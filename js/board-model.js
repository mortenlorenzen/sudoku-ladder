// Pure game state for the board (PRD 4.2, F11-F15). No DOM, so Node tests can
// import it. Cells are indexed 0..80, row by row. Notes are stored as 9-bit
// masks (bit d-1 set = digit d noted), which keeps history entries small and
// serialisable for F20 later.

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
  };
}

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
  return true;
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
  const bit = 1 << (digit - 1);
  if (mode === "pen") {
    after.value = cell.value === digit ? 0 : digit;
  } else if (mode === "snyder" || mode === "candidates") {
    if (cell.value !== 0) return false;
    after[mode] = cell[mode] ^ bit;
  } else {
    throw new Error(`unknown mode ${mode}`);
  }
  return commit(game, [{ i, before, after }]);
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

export const canUndo = (game) => game.history.length > 0;
export const canRedo = (game) => game.future.length > 0;

export function undo(game) {
  const action = game.history.pop();
  if (!action) return false;
  for (const ch of action) Object.assign(game.cells[ch.i], ch.before);
  game.future.push(action);
  return true;
}

export function redo(game) {
  const action = game.future.pop();
  if (!action) return false;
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
