// Pure game state for the board (PRD 4.2, F7-F15). No DOM, so Node tests can
// import it. Cells are indexed 0..80, row by row. Notes are stored as 9-bit
// masks (bit d-1 set = digit d noted), which keeps history entries small and
// serialisable for F20 later.

import { candidatesOf, snyderPlaces } from "./sudoku.js";

export const MODES = ["pen", "snyder", "candidates"];

export const rowOf = (i) => Math.floor(i / 9);
export const colOf = (i) => i % 9;
export const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
export const index = (row, col) => row * 9 + col;

// True when two cells share a row, column or block (and are not the same cell).
export function isPeer(a, b) {
  return a !== b && (rowOf(a) === rowOf(b) || colOf(a) === colOf(b) || boxOf(a) === boxOf(b));
}

export function maskHas(mask, digit) {
  return (mask & (1 << (digit - 1))) !== 0;
}

export function maskDigits(mask) {
  const out = [];
  for (let d = 1; d <= 9; d++) if (maskHas(mask, d)) out.push(d);
  return out;
}

function parseGrid(text, name) {
  if (typeof text !== "string" || !/^[0-9]{81}$/.test(text)) {
    throw new Error(`${name} must be 81 digits (0 for empty)`);
  }
  return [...text].map(Number);
}

// A new game from a puzzle { givens, solution } (81-character strings, PRD 6.3).
export function createGame(puzzle) {
  const givens = parseGrid(puzzle.givens, "givens");
  const solution = parseGrid(puzzle.solution, "solution");
  return {
    solution,
    cells: givens.map((v) => ({ given: v !== 0, value: v, snyder: 0, candidates: 0 })),
    history: [],
    future: [],
    push: null, // F9: the cell the last Pen digit "pushed" to, until the next action
    notation: 0, // F23: highest notation written: 0 none, 1 Snyder, 2 candidates
    hints: [], // F23: the highest level each hint reached, in order
  };
}

const bitOf = (digit) => 1 << (digit - 1);

const snapshot = (c) => ({ value: c.value, snyder: c.snyder, candidates: c.candidates });

// Record and apply one action made of cell changes. One action = one undo step (F13).
function commit(game, changes) {
  const real = changes.filter(
    (ch) =>
      ch.before.value !== ch.after.value ||
      ch.before.snyder !== ch.after.snyder ||
      ch.before.candidates !== ch.after.candidates,
  );
  if (real.length === 0) return false;
  for (const ch of real) Object.assign(game.cells[ch.i], ch.after);
  game.history.push(real);
  game.future = [];
  game.push = null;
  return true;
}

// The cells in the block of cell i, i included.
const boxCells = (i) => {
  const r0 = rowOf(i) - (rowOf(i) % 3);
  const c0 = colOf(i) - (colOf(i) % 3);
  return [0, 1, 2].flatMap((dr) => [0, 1, 2].map((dc) => index(r0 + dr, c0 + dc)));
};

// F9: if cell i is one of the user's own Snyder pair for the digit (exactly
// two empty cells in the block hold that Snyder note), the other cell.
function pushTarget(game, i, digit) {
  const noted = boxCells(i).filter((j) => game.cells[j].value === 0 && maskHas(game.cells[j].snyder, digit));
  return noted.length === 2 && noted.includes(i) ? noted.find((j) => j !== i) : null;
}

// F10a: placing X with Pen removes X from the candidates in the same row,
// column and block and from the Snyder notes in the same block.
function cleanupChanges(game, i, digit) {
  const bit = bitOf(digit);
  const out = [];
  game.cells.forEach((c, j) => {
    if (!isPeer(i, j) || c.given) return;
    const after = snapshot(c);
    after.candidates &= ~bit;
    if (boxOf(j) === boxOf(i)) after.snyder &= ~bit;
    out.push({ i: j, before: snapshot(c), after });
  });
  return out;
}

// Write a digit in the given mode (F14). Writing a digit that is already there
// removes it again (toggle). Givens never change (F15). Notes are only written
// in cells without a Pen digit.
export function input(game, i, digit, mode = "pen") {
  if (isSolved(game)) return false;
  const cell = game.cells[i];
  if (!cell || cell.given || !(digit >= 1 && digit <= 9)) return false;
  const before = snapshot(cell);
  const after = { ...before };
  if (mode === "pen") {
    after.value = cell.value === digit ? 0 : digit;
    if (after.value === 0) return commit(game, [{ i, before, after }]);
    // F9 is read before the cleanup (F10a) removes the pair's other note.
    const push = pushTarget(game, i, digit);
    const done = commit(game, [{ i, before, after }, ...cleanupChanges(game, i, digit)]);
    if (done) game.push = push;
    return done;
  } else if (mode === "snyder" || mode === "candidates") {
    if (cell.value !== 0) return false;
    after[mode] = cell[mode] ^ bitOf(digit);
  } else {
    throw new Error(`unknown mode ${mode}`);
  }
  const done = commit(game, [{ i, before, after }]);
  // F23: a level counts as used as soon as a note is written, even if it is
  // erased again later.
  if (done && after[mode] & bitOf(digit)) noteLevel(game, mode === "snyder" ? 1 : 2);
  return done;
}

function noteLevel(game, level) {
  game.notation = Math.max(game.notation ?? 0, level);
}

// F23: a new hint starts at level 1; showing a further level raises it.
export function recordHint(game, level) {
  if (level <= 1 || game.hints.length === 0) game.hints.push(level);
  else game.hints[game.hints.length - 1] = Math.max(game.hints[game.hints.length - 1], level);
}

// F10: every empty cell gets the candidates its row, column and block do not
// exclude (from the placed digits). Existing candidates are replaced, Snyder
// notes are kept, and the whole fill is one undo step.
export function fillCandidates(game) {
  if (isSolved(game)) return false;
  const grid = game.cells.map((c) => c.value);
  const changes = [];
  game.cells.forEach((c, i) => {
    if (c.value !== 0) return;
    changes.push({ i, before: snapshot(c), after: { ...snapshot(c), candidates: candidatesOf(grid, i) } });
  });
  const done = commit(game, changes);
  if (done) noteLevel(game, 2); // F23: Fill candidates counts as candidates
  return done;
}

// F8: the Snyder check. A Snyder note for X is marked when X does not have
// exactly 2 possible places in the block, or when the cell is not one of
// them. Possible places come from phase 2 of the solver (PRD 4.1.1) on the
// placed digits alone, so the user's own notes never affect the check.
// Returns, per cell, the masks `bad` (breaks the rule) and `single` (X has
// only this one place: a Hidden Single that can be placed).
export function snyderMarks(game) {
  const marks = game.cells.map(() => ({ bad: 0, single: 0 }));
  if (!game.cells.some((c) => c.value === 0 && c.snyder)) return marks;
  const poss = snyderPlaces(game.cells.map((c) => c.value));
  game.cells.forEach((c, i) => {
    if (c.value !== 0) return;
    for (const d of maskDigits(c.snyder)) {
      const places = boxCells(i).filter((j) => poss[j] & bitOf(d));
      if (places.length === 1 && places[0] === i) marks[i].single |= bitOf(d);
      else if (places.length !== 2 || !places.includes(i)) marks[i].bad |= bitOf(d);
    }
  });
  return marks;
}

// Delete: removes the Pen digit, or, in an empty cell, all its notes (F13, F14).
export function erase(game, i) {
  if (isSolved(game)) return false;
  const cell = game.cells[i];
  if (!cell || cell.given) return false;
  const before = snapshot(cell);
  const after = cell.value !== 0 ? { ...before, value: 0 } : { ...before, snyder: 0, candidates: 0 };
  return commit(game, [{ i, before, after }]);
}

// Start again: every digit and note the player wrote is cleared, givens stay.
// One undo step, so Undo brings it all back (owner's wish: no confirm dialog).
export function clearAll(game) {
  if (isSolved(game)) return false;
  const empty = { value: 0, snyder: 0, candidates: 0 };
  return commit(
    game,
    game.cells.flatMap((c, i) => (c.given ? [] : [{ i, before: snapshot(c), after: empty }])),
  );
}

// True when the player has written anything that Start again would clear.
export const hasEntries = (game) => game.cells.some((c) => !c.given && (c.value || c.snyder || c.candidates));

export const canUndo = (game) => game.history.length > 0;
export const canRedo = (game) => game.future.length > 0;

export function undo(game) {
  const action = game.history.pop();
  if (!action) return false;
  game.push = null;
  for (const ch of action) Object.assign(game.cells[ch.i], ch.before);
  game.future.push(action);
  return true;
}

export function redo(game) {
  const action = game.future.pop();
  if (!action) return false;
  game.push = null;
  for (const ch of action) Object.assign(game.cells[ch.i], ch.after);
  game.history.push(action);
  return true;
}

// How many times each digit is placed (givens + Pen). counts[d] for d = 1..9.
export function digitCounts(game) {
  const counts = new Array(10).fill(0);
  for (const c of game.cells) if (c.value) counts[c.value]++;
  return counts;
}

// Remaining placements per digit for the number buttons (F12). Never negative.
export function remaining(game) {
  return digitCounts(game).map((n, d) => (d === 0 ? 0 : Math.max(0, 9 - n)));
}

// Cells whose Pen digit differs from the solution (F15). Givens are never errors.
export function errorCells(game) {
  const out = new Set();
  game.cells.forEach((c, i) => {
    if (!c.given && c.value !== 0 && c.value !== game.solution[i]) out.add(i);
  });
  return out;
}

export function isSolved(game) {
  return game.cells.every((c, i) => c.value === game.solution[i]);
}

// Which digit is highlighted across the board (F11): the selected cell's digit,
// otherwise the digit last chosen on the number buttons or keys.
export function highlightDigit(game, selected, activeDigit) {
  const v = selected == null ? 0 : game.cells[selected].value;
  return v || activeDigit || 0;
}

export function nextMode(mode) {
  return MODES[(MODES.indexOf(mode) + 1) % MODES.length];
}
