#!/usr/bin/env node
// Generates the profile book data/books/profiles.json: a few puzzles for each
// player profile of docs/book chapter 10, so a new player can try them all
// and find their own. Seeded and reproducible:
//   node scripts/generate-profile-book.mjs
//
// Each puzzle is dug with the same rated digging as the main bank (a ceiling
// on the phase), then kept only if its feel metrics meet the profile's
// recipe (scripts/feel.mjs). The aesthete's puzzles are dug in pairs of cells
// that mirror each other through the centre, so their givens are symmetric.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { rate, countSolutions, gridToString } from "../js/sudoku.js";
import { prng, randomSolution, entry, formatBank } from "./generate-puzzles.mjs";
import { PROFILES, feelMetrics } from "./feel.mjs";

export const SEED = 20261207;
export const PREFIX = "f";

function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Rated digging (as carve() in generate-puzzles.mjs), optionally in
 * symmetric pairs: cell i and cell 80 − i are removed together.
 */
export function carveProfile(solution, rand, { phase, clues: [lo, hi], symmetric = false }) {
  const target = lo + Math.floor(rand() * (hi - lo + 1));
  const grid = solution.slice();
  let count = 81;
  const groups = symmetric
    ? shuffle([...Array(41).keys()], rand).map((i) => (i === 40 ? [40] : [i, 80 - i]))
    : shuffle([...Array(81).keys()], rand).map((i) => [i]);
  for (const cells of groups) {
    if (count - cells.length < target) continue;
    const keep = cells.map((c) => grid[c]);
    for (const c of cells) grid[c] = 0;
    const givens = gridToString(grid);
    const got = countSolutions(givens) === 1 ? rate(givens).phase : null;
    if (got !== null && got <= phase) count -= cells.length;
    else cells.forEach((c, k) => (grid[c] = keep[k]));
  }
  return gridToString(grid);
}

export const idOf = (n) => `${PREFIX}${String(n).padStart(2, "0")}`;

export function generateProfileBook({ seed = SEED, log = () => {} } = {}) {
  const book = [];
  const seen = new Set();
  PROFILES.forEach((profile, pi) => {
    profile.rungs.forEach((rung, ri) => {
      const rand = prng(seed + 100 * pi + ri);
      let found = 0;
      let tries = 0;
      while (found < rung.count) {
        tries++;
        const givens = carveProfile(randomSolution(rand), rand, rung.carve);
        if (seen.has(givens)) continue;
        const r = rate(givens);
        if (!r.solved || !rung.accept(r, feelMetrics(givens, r))) continue;
        seen.add(givens);
        book.push({ ...entry(idOf(book.length + 1), givens), profile: profile.id });
        found++;
      }
      log(`${profile.id} rung ${ri + 1}: ${found} in ${tries} tries`);
    });
  });
  return book;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = Date.now();
  const book = generateProfileBook({ log: (m) => console.log(`${m} (${((Date.now() - t0) / 1000).toFixed(0)} s)`) });
  writeFileSync(new URL("../data/books/profiles.json", import.meta.url), formatBank(book));
  console.log(`wrote ${book.length} puzzles in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
