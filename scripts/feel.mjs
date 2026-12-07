// Feel metrics for a rated puzzle (docs/book chapter 7.5) and the player
// profile recipes built on them (chapter 10). Pure logic, used by the
// profile book generator and its test. Nothing here runs in the browser.

import { rate, parseGrid, candidatesOf, UNITS } from "../js/sudoku.js";

/** Technique tiers for `peak` (chapter 10.1): 1 singles, 2 walls, 3 pairs and triples, 4 X-Wing. */
export const TIER = {
  "hidden-single": 1,
  "near-full-single": 1,
  "naked-single": 1,
  "candidate-single": 1,
  pointing: 2,
  "box-line": 2,
  "snyder-single": 2,
  "snyder-hidden-pair": 3,
  "naked-pair": 3,
  "naked-triple": 3,
  "hidden-pair": 3,
  "hidden-triple": 3,
  "snyder-stacked-pairs": 4,
  "x-wing": 4,
};

const popcount = (m) => {
  let n = 0;
  while (m) {
    m &= m - 1;
    n++;
  }
  return n;
};

/** Cells a plain single would fill now: one candidate, or the only place for a digit in a unit. */
export function openSingles(grid) {
  const cells = new Set();
  const cand = grid.map((v, c) => (v ? 0 : candidatesOf(grid, c)));
  for (let c = 0; c < 81; c++) if (!grid[c] && popcount(cand[c]) === 1) cells.add(c);
  for (const u of UNITS) {
    for (let d = 1; d <= 9; d++) {
      const b = 1 << (d - 1);
      if (u.cells.some((c) => grid[c] === d)) continue;
      const places = u.cells.filter((c) => !grid[c] && cand[c] & b);
      if (places.length === 1) cells.add(places[0]);
    }
  }
  return cells.size;
}

/** True when the givens look the same after a half turn (180° symmetry). */
export function isSymmetric(givens) {
  for (let i = 0; i < 81; i++) if ((givens[i] === "0") !== (givens[80 - i] === "0")) return false;
  return true;
}

/**
 * The feel vector of chapter 7.5 from the solver's moves. `open` is counted
 * before every move; a breakthrough is a move from the puzzle's own phase
 * (phase 2 or 3), as in `phase_breaks`.
 */
export function feelMetrics(givens, r = rate(givens)) {
  const grid = parseGrid(givens);
  const open = [];
  for (const m of r.moves) {
    open.push(openSingles(grid));
    if (m.kind === "place") grid[m.cell] = m.digit;
  }
  const n = r.moves.length;
  const placeOpen = r.moves.map((m, i) => (m.kind === "place" ? open[i] : null)).filter((v) => v !== null);
  const breaks = r.phase > 1 ? r.moves.map((m, i) => (m.phase === r.phase ? i : -1)).filter((i) => i >= 0) : [];
  const tier = (m) => Math.max(...m.tags.map((t) => TIER[t] ?? 1));
  const jumps = breaks.map((i) => (open[Math.min(i + 3, n - 1)] - open[i]) * tier(r.moves[i]));
  return {
    phase: r.phase,
    breaks: r.phase_breaks,
    peak: Math.max(...r.techniques.map((t) => TIER[t] ?? 1)),
    opening: open[0],
    meanOpen: Math.round((10 * placeOpen.reduce((a, b) => a + b, 0)) / placeOpen.length) / 10,
    // Placements where no plain single was open: the solver needed a wall or more.
    deadStops: placeOpen.filter((v) => v === 0).length,
    firstBreak: breaks.length ? Math.round((100 * breaks[0]) / n) / 100 : null,
    distinct: r.techniques.length,
    aha: jumps.length ? Math.round((10 * Math.max(...jumps)) / jumps.length) / 10 : 0,
    givens: [...givens].filter((ch) => ch !== "0").length,
    steps: n,
    symmetric: isSymmetric(givens),
  };
}

const has = (r, tag) => r.techniques.includes(tag);
const only = (r, tags) => r.techniques.every((t) => tags.includes(t));

/**
 * The profiles of chapter 10, in the book's order, with the recipe each
 * puzzle must meet. A recipe is a list of "rungs": the improver has one
 * rung per step of its curriculum (10.4), the others one rung used for all
 * their puzzles. Every puzzle in phase 2 or 3 also has an on-ramp of at
 * least 3 open singles at the start (improvement 4 in chapter 9.8). `carve` says how the generator digs: the wanted phase,
 * the clue target and whether to dig in symmetric pairs.
 */
export const PROFILES = [
  {
    id: "newcomer",
    rungs: [
      {
        count: 4,
        carve: { phase: 1, clues: [32, 36] },
        accept: (r, m) => m.phase === 1 && only(r, ["hidden-single"]) && m.opening >= 10 && m.meanOpen >= 9 && m.givens >= 30 && m.steps <= 51,
      },
    ],
  },
  {
    id: "relaxer",
    rungs: [
      {
        count: 2,
        carve: { phase: 1, clues: [27, 31] },
        accept: (r, m) => m.phase === 1 && m.peak === 1 && m.opening >= 6 && m.meanOpen >= 7 && m.steps >= 50 && m.steps <= 56,
      },
      // A touch of resistance: one invisible wall (Larche & Dixon, 10.3).
      {
        count: 2,
        carve: { phase: 1, clues: [26, 30] },
        accept: (r, m) => m.phase === 1 && m.peak === 2 && m.opening >= 6 && m.meanOpen >= 7 && m.steps >= 50 && m.steps <= 56,
      },
    ],
  },
  {
    id: "improver",
    rungs: [
      { count: 1, carve: { phase: 1, clues: [30, 34] }, accept: (r, m) => m.phase === 1 && only(r, ["hidden-single"]) && m.meanOpen >= 9 },
      { count: 1, carve: { phase: 1, clues: [22, 25] }, accept: (r, m) => m.phase === 1 && m.peak === 1 && m.meanOpen < 5 },
      { count: 1, carve: { phase: 1, clues: [22, 26] }, accept: (r, m) => m.phase === 1 && m.peak === 2 && m.meanOpen >= 5 },
      {
        count: 1,
        carve: { phase: 2, clues: [0, 0] },
        accept: (r, m) => m.phase === 2 && m.breaks === 1 && m.opening >= 4 && m.firstBreak >= 0.3,
      },
      { count: 1, carve: { phase: 2, clues: [0, 0] }, accept: (r, m) => m.phase === 2 && m.breaks >= 3 && m.opening >= 3 && has(r, "snyder-hidden-pair") },
      {
        count: 1,
        carve: { phase: 3, clues: [0, 0] },
        accept: (r, m) =>
          m.phase === 3 &&
          m.breaks <= 3 &&
          m.opening >= 3 &&
          has(r, "naked-pair") &&
          !["snyder-stacked-pairs", "naked-triple", "hidden-pair", "hidden-triple", "x-wing"].some((t) => has(r, t)),
      },
      {
        count: 1,
        carve: { phase: 3, clues: [0, 0] },
        accept: (r, m) =>
          m.phase === 3 &&
          m.breaks <= 6 &&
          m.opening >= 3 &&
          (has(r, "naked-triple") || has(r, "hidden-pair")) &&
          !has(r, "x-wing") &&
          !has(r, "snyder-stacked-pairs"),
      },
      { count: 1, carve: { phase: 3, clues: [0, 0] }, accept: (r, m) => m.phase === 3 && m.opening >= 3 && has(r, "x-wing") },
    ],
  },
  {
    id: "speed",
    rungs: [
      {
        count: 2,
        carve: { phase: 1, clues: [24, 28] },
        accept: (r, m) => m.phase === 1 && m.givens <= 30 && m.opening >= 6 && m.meanOpen >= 6 && m.deadStops === 0,
      },
      // A sprint with one hurdle (10.5).
      {
        count: 2,
        carve: { phase: 2, clues: [0, 0] },
        accept: (r, m) => m.phase === 2 && m.breaks === 1 && m.opening >= 6 && m.meanOpen >= 5,
      },
    ],
  },
  {
    id: "expert",
    rungs: [
      {
        count: 4,
        carve: { phase: 3, clues: [0, 0] },
        accept: (r, m) => m.phase === 3 && m.peak >= 4 && m.breaks >= 5 && m.distinct >= 6 && m.opening >= 3,
      },
    ],
  },
  {
    id: "aesthete",
    rungs: [
      {
        count: 4,
        carve: { phase: 2, clues: [0, 0], symmetric: true },
        accept: (r, m) =>
          m.symmetric && m.opening >= 3 && m.givens <= 28 && m.phase >= 2 && m.breaks >= 1 && m.breaks <= 3 && m.firstBreak >= 0.4 && m.firstBreak <= 0.7 && m.aha >= 6,
      },
    ],
  },
];

/** Which rung of the profile a puzzle meets, or -1. */
export function rungOf(profileId, givens) {
  const profile = PROFILES.find((p) => p.id === profileId);
  const r = rate(givens);
  if (!r.solved) return -1;
  const m = feelMetrics(givens, r);
  return profile.rungs.findIndex((rung) => rung.accept(r, m));
}
