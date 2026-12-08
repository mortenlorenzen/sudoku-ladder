#!/usr/bin/env node
// Generates the library books data/library/<book>.json: two books of 30
// puzzles for each player profile of docs/book chapter 10, made with the same
// recipes as the profile book (scripts/feel.mjs). The second book of a profile
// ("Ekspert 2") leans its mix another way where the recipe has more than one
// rung. Seeded and reproducible:
//   node scripts/generate-library.mjs              # every book (several minutes)
//   node scripts/generate-library.mjs expert-2     # one book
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
 * Two books per profile: the book id (the profile, then "<profile>-2"), the
 * id prefix of its puzzles and how many puzzles each rung of the profile's
 * recipe gives. The improver's first book climbs the ladder of 10.4 evenly,
 * the second spends more time on the high rungs; the relaxer and the speed
 * solver get a share with one wall or one hurdle, the second book a bigger one.
 */
export const LIBRARY = [
  { profile: "newcomer", prefix: "n", counts: [30] },
  { profile: "relaxer", prefix: "r", counts: [20, 10] },
  { profile: "improver", prefix: "i", counts: [4, 4, 4, 4, 4, 4, 3, 3] },
  { profile: "speed", prefix: "s", counts: [20, 10] },
  { profile: "expert", prefix: "x", counts: [30] },
  { profile: "aesthete", prefix: "a", counts: [30] },
  { book: "newcomer-2", volume: 2, profile: "newcomer", prefix: "n2", counts: [30] },
  { book: "relaxer-2", volume: 2, profile: "relaxer", prefix: "r2", counts: [10, 20] },
  { book: "improver-2", volume: 2, profile: "improver", prefix: "i2", counts: [2, 2, 3, 3, 4, 4, 6, 6] },
  { book: "speed-2", volume: 2, profile: "speed", prefix: "s2", counts: [10, 20] },
  { book: "expert-2", volume: 2, profile: "expert", prefix: "x2", counts: [30] },
  { book: "aesthete-2", volume: 2, profile: "aesthete", prefix: "a2", counts: [30] },
];

/** A spec's book id: the profile for the first book, "<profile>-2" for the second. */
export const bookIdOf = (spec) => spec.book ?? spec.profile;
export const fileOf = (book) => `data/library/${book}.json`;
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
    // A second volume draws from its own stream, so it does not retry the first one's grids.
    const rand = prng(seed + 100 * pi + ri + 10000 * ((spec.volume ?? 1) - 1));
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
    log(`${bookIdOf(spec)} rung ${ri + 1}: ${count} in ${tries} tries`);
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
    const id = bookIdOf(spec);
    const path = new URL(`../${fileOf(id)}`, import.meta.url);
    if (only.length && !only.includes(id)) {
      // Keep the other books' givens out of this one.
      for (const p of JSON.parse(readFileSync(path, "utf8"))) seen.add(p.givens);
      continue;
    }
    const book = generateLibraryBook(spec, {
      seen,
      log: (m) => console.log(`${m} (${((Date.now() - t0) / 1000).toFixed(0)} s)`),
    });
    writeFileSync(path, formatBank(book));
    console.log(`wrote ${fileOf(id)}: ${book.length} puzzles`);
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
