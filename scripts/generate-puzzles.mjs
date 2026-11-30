#!/usr/bin/env node
// Generates the puzzle bank data/puzzles.json (PRD F1, 6.1) with a fixed
// seed, so the result can be reproduced: `node scripts/generate-puzzles.mjs`.
//
// Each puzzle has exactly one solution (countSolutions, F2) and is rated with
// the same js/sudoku.js the browser uses (rate(), PRD 4.1.1). Only puzzles of
// the wanted phase are kept, 300 per phase (PRD 11.1). Ids never change:
// when the bank grows, new puzzles are appended and existing ones are kept,
// so saved progress still matches.
//
// If the target is not reached within the time limit, the puzzles found so
// far are written, and the count must be noted in specs/questions.md (6.1).

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { rate, countSolutions, gridToString } from "../js/sudoku.js";

export const SEED = 20261130;
export const TARGET = { 1: 300, 2: 300, 3: 300 };
export const TIME_LIMIT_MS = 30 * 60 * 1000;
// Clue counts to aim for in phase 1, drawn evenly per puzzle. Fewer clues
// make walls and Naked Singles more likely, so the bank spans several tags
// (F5). Phases 2 and 3 are carved as far as they go: a puzzle needs few clues
// before phase 1 gets stuck.
export const CLUES = { min: 22, max: 34 };

/**
 * Each phase has its own PRNG, so phase 1 stays as in build step 4, and a
 * phase can be generated (or extended) without the others.
 */
export const seedOf = (seed, phase) => (phase === 1 ? seed : seed + phase);

/** The example from PRD 6.3 is the first puzzle of the bank (id p0001). */
export const PRD_EXAMPLE = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";

/** mulberry32: a small seeded PRNG returning floats in [0, 1). */
export function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A random full, valid grid (backtracking with shuffled digits). */
export function randomSolution(rand) {
  const grid = new Array(81).fill(0);
  const ok = (cell, d) => {
    const r = Math.floor(cell / 9), c = cell % 9;
    const br = r - (r % 3), bc = c - (c % 3);
    for (let i = 0; i < 9; i++) {
      if (grid[r * 9 + i] === d || grid[i * 9 + c] === d) return false;
      if (grid[(br + Math.floor(i / 3)) * 9 + bc + (i % 3)] === d) return false;
    }
    return true;
  };
  const fill = (cell) => {
    if (cell === 81) return true;
    for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand)) {
      if (!ok(cell, d)) continue;
      grid[cell] = d;
      if (fill(cell + 1)) return true;
    }
    grid[cell] = 0;
    return false;
  };
  fill(0);
  return grid;
}

/**
 * Removes clues from a full grid in random order. A removal is kept only if
 * the puzzle still has one solution and the solver still finishes it in the
 * wanted phase or a lower one. Stops at the clue target, or when no further
 * clue can be removed. The caller keeps the puzzle only if it ends in the
 * wanted phase. (For phase 1 this is the same rule as in build step 4, so
 * the phase 1 puzzles stay the same.)
 */
export function carve(solution, rand, phase, clues) {
  const grid = solution.slice();
  let count = 81;
  for (const cell of shuffle([...Array(81).keys()], rand)) {
    if (count <= clues) break;
    const keep = grid[cell];
    grid[cell] = 0;
    const givens = gridToString(grid);
    if (countSolutions(givens) !== 1) {
      grid[cell] = keep;
      continue;
    }
    const got = rate(givens).phase;
    if (got !== null && got <= phase) count--;
    else grid[cell] = keep;
  }
  return gridToString(grid);
}

/** The bank entry for a puzzle: the fields of the data model (PRD 6.3). */
export function entry(id, givens) {
  const r = rate(givens);
  return {
    id,
    givens,
    solution: r.solution,
    phase: r.phase,
    phase_breaks: r.phase_breaks,
    techniques: r.techniques,
    steps: r.steps,
  };
}

export const idOf = (n) => `p${String(n).padStart(4, "0")}`;

/** One JSON object per line, so diffs show whole puzzles. */
export function formatBank(bank) {
  return `[\n${bank.map((p) => `  ${JSON.stringify(p)}`).join(",\n")}\n]\n`;
}

export function generate({ existing = [], target = TARGET, seed = SEED, timeLimitMs = TIME_LIMIT_MS, log = () => {} } = {}) {
  const started = Date.now();
  const bank = existing.slice();
  const seen = new Set(bank.map((p) => p.givens));
  const add = (givens) => {
    bank.push(entry(idOf(bank.length + 1), givens));
    seen.add(givens);
  };
  if (!seen.has(PRD_EXAMPLE)) add(PRD_EXAMPLE);
  for (const [phaseKey, want] of Object.entries(target)) {
    const phase = Number(phaseKey);
    const rand = prng(seedOf(seed, phase));
    while (bank.filter((p) => p.phase === phase).length < want) {
      if (Date.now() - started > timeLimitMs) {
        log(`time limit reached: phase ${phase} has ${bank.filter((p) => p.phase === phase).length} of ${want}`);
        return { bank, complete: false };
      }
      const clues = phase === 1 ? CLUES.min + Math.floor(rand() * (CLUES.max - CLUES.min + 1)) : 0;
      const givens = carve(randomSolution(rand), rand, phase, clues);
      if (seen.has(givens) || rate(givens).phase !== phase) continue;
      add(givens);
    }
    log(`phase ${phase}: ${bank.filter((p) => p.phase === phase).length} puzzles`);
  }
  return { bank, complete: true };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = new URL("../data/puzzles.json", import.meta.url);
  // Keep existing ids: only append (PRD 6.1). Pass --fresh to start over.
  const fresh = process.argv.includes("--fresh");
  const existing = !fresh && existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : [];
  const t0 = Date.now();
  const { bank, complete } = generate({ existing, log: (m) => console.log(m) });
  writeFileSync(out, formatBank(bank));
  console.log(`wrote ${bank.length} puzzles in ${((Date.now() - t0) / 1000).toFixed(1)} s${complete ? "" : " (target not reached)"}`);
}
