#!/usr/bin/env node
// Generates the library books data/library/<profile>.json: one book of 30
// puzzles for each player profile of docs/book chapter 10, made with the same
// recipes as the profile book (scripts/feel.mjs). Seeded and reproducible:
//   node scripts/generate-library.mjs            # every book (a few minutes)
//   node scripts/generate-library.mjs expert     # one book
//
// The books are not part of the app's first download: the app only ships the
// catalog data/library.json and fetches a book when the player taps "Hent".
// Givens are unique across the main bank, the profile book and every library
// book, and so are the puzzle ids (one letter per book).

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { rate } from "../js/sudoku.js";
import { prng, randomSolution, entry, formatBank } from "./generate-puzzles.mjs";
import { PROFILES, feelMetrics } from "./feel.mjs";
import { carveProfile } from "./generate-profile-book.mjs";

export const SEED = 20261208;
export const BOOK_SIZE = 30;

/**
 * One book per profile: the id prefix and how many puzzles each rung of the
 * profile's recipe gives. The improver's book climbs the ladder of 10.4; the
 * relaxer and the speed solver get a share with one wall or one hurdle.
 */
export const LIBRARY = [
  { profile: "newcomer", prefix: "n", counts: [30] },
  { profile: "relaxer", prefix: "r", counts: [20, 10] },
  { profile: "improver", prefix: "i", counts: [4, 4, 4, 4, 4, 4, 3, 3] },
  { profile: "speed", prefix: "s", counts: [20, 10] },
  { profile: "expert", prefix: "x", counts: [30] },
  { profile: "aesthete", prefix: "a", counts: [30] },
];

export const fileOf = (profile) => `data/library/${profile}.json`;
export const libraryIdOf = (prefix, n) => `${prefix}${String(n).padStart(2, "0")}`;

/** Easy before hard inside a rung: phase, breakthroughs, then more room to breathe first. */
function gentle(a, b) {
  return a.phase - b.phase || a.phase_breaks - b.phase_breaks || b.m.meanOpen - a.m.meanOpen || a.steps - b.steps;
}

/** Generates one library book. `seen` holds givens already used anywhere; new ones are added. */
export function generateLibraryBook(spec, { seed = SEED, seen = new Set(), log = () => {} } = {}) {
  const pi = PROFILES.findIndex((p) => p.id === spec.profile);
  const profile = PROFILES[pi];
  const book = [];
  spec.counts.forEach((count, ri) => {
    const rung = profile.rungs[ri];
    const rand = prng(seed + 100 * pi + ri);
    const found = [];
    let tries = 0;
    while (found.length < count) {
      tries++;
      const givens = carveProfile(randomSolution(rand), rand, rung.carve);
      if (seen.has(givens)) continue;
      const r = rate(givens);
      if (!r.solved) continue;
      const m = feelMetrics(givens, r);
      if (!rung.accept(r, m)) continue;
      seen.add(givens);
      found.push({ ...entry("", givens), m });
    }
    book.push(...found.sort(gentle));
    log(`${spec.profile} rung ${ri + 1}: ${count} in ${tries} tries`);
  });
  return book.map(({ m, ...p }, i) => ({ ...p, id: libraryIdOf(spec.prefix, i + 1), profile: spec.profile }));
}

/** Givens of the bank and the profile book, so library puzzles are new. */
export function usedGivens() {
  const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
  return new Set([...read("data/puzzles.json"), ...read("data/books/profiles.json")].map((p) => p.givens));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2);
  const t0 = Date.now();
  const seen = usedGivens();
  for (const spec of LIBRARY) {
    const path = new URL(`../${fileOf(spec.profile)}`, import.meta.url);
    if (only.length && !only.includes(spec.profile)) {
      // Keep the other books' givens out of this one.
      for (const p of JSON.parse(readFileSync(path, "utf8"))) seen.add(p.givens);
      continue;
    }
    const book = generateLibraryBook(spec, {
      seen,
      log: (m) => console.log(`${m} (${((Date.now() - t0) / 1000).toFixed(0)} s)`),
    });
    writeFileSync(path, formatBank(book));
    console.log(`wrote ${fileOf(spec.profile)}: ${book.length} puzzles`);
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
