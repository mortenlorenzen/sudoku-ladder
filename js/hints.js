// The hint engine (PRD F16–F18) and the texts of the review after solving
// (F19). Pure logic without DOM, so Node tests can import it.
//
// A hint uses the same solver and the same order as the rating (4.1.2), so it
// suggests the least notation first: a → b → c → d → e → f → g. It works from
// the placed digits (givens + Pen) and ignores the user's notes, except that
// an elimination the user has already made in the candidates is skipped
// (F16). A Pen digit that differs from the solution comes first (F18).

import { findMove, newMemory, applyMove, fullCandidates, blockOf, rowOf, colOf } from "./sudoku.js";

const bit = (digit) => 1 << (digit - 1);

/** The hint levels of F17: technique, area, cells, move. */
export const HINT_LEVELS = 4;

// Singles and walls on the candidates keep their letter, and the hint says it
// is about the candidates (4.1.2, third consequence).
const ON_CANDIDATES = new Set(["candidate-single", "pointing", "box-line"]);

/**
 * True when the user has already made every elimination of the move in their
 * candidates: the cell has candidates, and the digit is not among them.
 */
export function madeByUser(move, userCandidates) {
  if (move.kind !== "eliminate" || !userCandidates) return false;
  return move.eliminations.every(({ cell, digits }) => {
    const mask = userCandidates[cell];
    return mask !== 0 && digits.every((d) => !(mask & bit(d)));
  });
}

/**
 * Finds the hint for a board.
 *   grid: 81 placed digits (givens and Pen, 0 = empty)
 *   solution: 81 digits
 *   candidates: the user's candidate masks (81), or null
 * Returns { kind: "error", cell, digit, areas, cells }, { kind: "move", move,
 * areas, cells } or { kind: "none" } when the solver finds no move (outside
 * the ladder, F6).
 */
export function findHint({ grid, solution, candidates = null }) {
  for (let cell = 0; cell < 81; cell++) {
    if (grid[cell] && grid[cell] !== solution[cell]) {
      return { kind: "error", cell, digit: grid[cell], areas: [{ type: "block", index: blockOf(cell) }], cells: [cell] };
    }
  }
  const work = grid.slice();
  const memory = newMemory();
  for (let guard = 0; guard < 729; guard++) {
    if (!work.includes(0)) return { kind: "none" };
    const move = findMove(work, memory);
    if (!move) return { kind: "none" };
    if (!madeByUser(move, candidates)) return { kind: "move", move, areas: move.areas, cells: move.cells };
    applyMove(work, memory, move);
  }
  return { kind: "none" };
}

// ---------------------------------------------------------------------------
// Texts. Every key is written out, so the N10 test finds it.

/** "r3k5": row and column from 1, as in the cells' names. */
export const cellName = (t, cell) => t("hint.cellName", { row: rowOf(cell) + 1, col: colOf(cell) + 1 });

export function areaName(t, area) {
  const n = area.index + 1;
  if (area.type === "block") return t("hint.area.block", { n });
  if (area.type === "row") return t("hint.area.row", { n });
  return t("hint.area.col", { n });
}

/** "1, 2 og 3" */
export function joinList(t, items) {
  if (items.length <= 1) return items.join("");
  return t("hint.list", { first: items.slice(0, -1).join(", "), last: items[items.length - 1] });
}

export const techniqueName = (t, tag) => t(`technique.${tag}`);

/** The line for one hint level (1–4). */
export function hintLine(t, hint, level) {
  if (hint.kind === "none") return level === 1 ? t("hint.none") : "";
  if (hint.kind === "error") {
    if (level === 1) return t("hint.error");
    if (level === 2) return t("hint.areas", { areas: joinList(t, hint.areas.map((a) => areaName(t, a))) });
    if (level === 3) return t("hint.cells", { cells: joinList(t, hint.cells.map((c) => cellName(t, c))) });
    return t("hint.error.remove", { digit: hint.digit, cell: cellName(t, hint.cell) });
  }
  const { move } = hint;
  if (level === 1) {
    const params = { letter: move.letter, name: techniqueName(t, move.technique) };
    if (move.phase === 2) return t("hint.technique.snyder", { ...params, digits: joinList(t, move.noteDigits.map(String)) });
    if (move.phase === 3 && ON_CANDIDATES.has(move.technique)) return t("hint.technique.candidates", params);
    const walls = move.tags.filter((tag) => tag === "pointing" || tag === "box-line");
    if (walls.length) return t("hint.technique.wall", { ...params, walls: joinList(t, walls.map((w) => techniqueName(t, w))) });
    return t("hint.technique", params);
  }
  if (level === 2) return t("hint.areas", { areas: joinList(t, hint.areas.map((a) => areaName(t, a))) });
  if (level === 3) return t("hint.cells", { cells: joinList(t, hint.cells.map((c) => cellName(t, c))) });
  return moveAction(t, move);
}

/** Level 4: the placement or elimination, which the user makes themselves. */
export function moveAction(t, move) {
  if (move.kind === "place") return t("hint.place", { digit: move.digit, cell: cellName(t, move.cell) });
  const list = joinList(
    t,
    move.eliminations.map(({ cell, digits }) => t("hint.elimination", { digits: joinList(t, digits.map(String)), cell: cellName(t, cell) })),
  );
  return move.phase === 2 ? t("hint.eliminate.snyder", { list }) : t("hint.eliminate", { list });
}

/** All lines up to the level, as shown under the board. */
export function hintLines(t, hint, level) {
  const out = [];
  for (let l = 1; l <= level; l++) {
    const line = hintLine(t, hint, l);
    if (line) out.push(line);
  }
  return out;
}

/**
 * Which cells the board marks at a level: the area from level 2, the cells
 * from level 3, and at level 4 the cell to fill or the cells to clear.
 */
export function hintMarks(hint, level) {
  const area = new Set();
  const cells = new Set();
  const targets = new Set();
  if (hint.kind === "none") return { area, cells, targets };
  if (level >= 2) for (const a of hint.areas) for (const c of areaCells(a)) area.add(c);
  if (level >= 3) for (const c of hint.cells) cells.add(c);
  if (level >= 4) {
    if (hint.kind === "error") targets.add(hint.cell);
    else if (hint.move.kind === "place") targets.add(hint.move.cell);
    else for (const e of hint.move.eliminations) targets.add(e.cell);
  }
  return { area, cells, targets };
}

export function areaCells(area) {
  const all = [...Array(81).keys()];
  if (area.type === "block") return all.filter((c) => blockOf(c) === area.index);
  if (area.type === "row") return all.filter((c) => rowOf(c) === area.index);
  return all.filter((c) => colOf(c) === area.index);
}

// ---------------------------------------------------------------------------
// The review after solving (F19): the solver's solution from the givens, step
// by step, with the technique's name and letter for each move.

/** Board states for the review: step 0 is the givens, step k is after move k. */
export function reviewSteps(givens, moves) {
  const grid = [...givens].map(Number);
  const memory = newMemory();
  const steps = [{ grid: grid.slice(), candidates: null, move: null }];
  for (const move of moves) {
    // Phase 3 writes the candidates when it is first needed, as in solve().
    if (move.phase === 3 && !memory.cands) memory.cands = fullCandidates(grid);
    applyMove(grid, memory, move);
    steps.push({ grid: grid.slice(), candidates: memory.cands ? memory.cands.slice() : null, move });
  }
  return steps;
}

/** "Trin 3 af 51: Hidden Single (a). Skriv 7 i r3k4." */
export function reviewLine(t, step, index, total) {
  if (!step.move) return t("review.start", { total });
  const { move } = step;
  return t("review.step", {
    n: index,
    total,
    name: techniqueName(t, move.technique),
    letter: move.letter,
    action: moveAction(t, move),
  });
}


/**
 * The techniques the review's step list can be narrowed to: one entry per
 * technique in the solution, in the order they first appear, with the count.
 */
export function reviewTechniques(steps) {
  const seen = new Map();
  for (const { move } of steps) {
    if (!move) continue;
    const entry = seen.get(move.technique) ?? { technique: move.technique, letter: move.letter, count: 0 };
    entry.count++;
    seen.set(move.technique, entry);
  }
  return [...seen.values()];
}

/** Step numbers shown in the list: all of them, or only one technique's. */
export function reviewIndexes(steps, technique = null) {
  return steps.map((s, i) => i).filter((i) => technique == null || steps[i].move?.technique === technique);
}
