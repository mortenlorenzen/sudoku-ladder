// Board state (PRD F11-F15): Pen, notes toggle, delete, undo/redo, counter,
// error detection, solved state and highlighting. Pure logic, no browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createGame,
  input,
  erase,
  undo,
  redo,
  canUndo,
  canRedo,
  remaining,
  errorCells,
  isSolved,
  highlightDigit,
  isPeer,
  nextMode,
  maskDigits,
  index,
  clearAll,
  hasEntries,
} from "../../js/board-model.js";
// The first puzzle of the bank is the example from PRD 6.3.
const DEMO_PUZZLE = JSON.parse(readFileSync("data/puzzles.json", "utf8"))[0];

const EMPTY = 2; // r1c3 is empty in the demo puzzle (solution 4)
const GIVEN = 0; // r1c1 is a given 5

const fresh = () => createGame(DEMO_PUZZLE);

test("createGame rejects grids that are not 81 digits", () => {
  assert.throws(() => createGame({ givens: "123", solution: DEMO_PUZZLE.solution }));
  assert.throws(() => createGame({ givens: DEMO_PUZZLE.givens, solution: "x".repeat(81) }));
});

test("F15: givens cannot be changed or erased", () => {
  const g = fresh();
  assert.equal(input(g, GIVEN, 9), false);
  assert.equal(input(g, GIVEN, 9, "snyder"), false);
  assert.equal(erase(g, GIVEN), false);
  assert.equal(g.cells[GIVEN].value, 5);
  assert.equal(canUndo(g), false);
});

test("F14: Pen writes a digit and the same digit again removes it", () => {
  const g = fresh();
  assert.equal(input(g, EMPTY, 4), true);
  assert.equal(g.cells[EMPTY].value, 4);
  assert.equal(input(g, EMPTY, 7), true);
  assert.equal(g.cells[EMPTY].value, 7);
  assert.equal(input(g, EMPTY, 7), true);
  assert.equal(g.cells[EMPTY].value, 0);
});

test("F14: Snyder and candidate notes toggle per digit and are kept apart", () => {
  const g = fresh();
  input(g, EMPTY, 2, "snyder");
  input(g, EMPTY, 9, "snyder");
  input(g, EMPTY, 1, "candidates");
  assert.deepEqual(maskDigits(g.cells[EMPTY].snyder), [2, 9]);
  assert.deepEqual(maskDigits(g.cells[EMPTY].candidates), [1]);
  input(g, EMPTY, 2, "snyder");
  assert.deepEqual(maskDigits(g.cells[EMPTY].snyder), [9]);
});

test("notes are not written in a cell that holds a Pen digit", () => {
  const g = fresh();
  input(g, EMPTY, 4);
  assert.equal(input(g, EMPTY, 2, "snyder"), false);
  assert.equal(g.cells[EMPTY].snyder, 0);
});

test("F14: delete removes the Pen digit first, then the notes", () => {
  const g = fresh();
  input(g, EMPTY, 2, "snyder");
  input(g, EMPTY, 3, "candidates");
  input(g, EMPTY, 4);
  assert.equal(erase(g, EMPTY), true);
  assert.equal(g.cells[EMPTY].value, 0);
  assert.notEqual(g.cells[EMPTY].snyder, 0);
  assert.equal(erase(g, EMPTY), true);
  assert.equal(g.cells[EMPTY].snyder, 0);
  assert.equal(g.cells[EMPTY].candidates, 0);
  assert.equal(erase(g, EMPTY), false, "erasing an empty cell is not an action");
});

test("F13: undo and redo cover Pen, notes and delete, one action at a time", () => {
  const g = fresh();
  input(g, EMPTY, 2, "snyder");
  input(g, EMPTY, 3, "candidates");
  input(g, EMPTY, 4);
  erase(g, EMPTY);
  const states = [];
  const snap = () => ({ ...g.cells[EMPTY] });
  states.push(snap());
  for (let k = 0; k < 4; k++) {
    assert.equal(undo(g), true);
    states.push(snap());
  }
  assert.equal(undo(g), false);
  assert.deepEqual(states.map((c) => c.value), [0, 4, 0, 0, 0]);
  assert.deepEqual(states.map((c) => c.candidates), [4, 4, 4, 0, 0]);
  assert.deepEqual(states.map((c) => c.snyder), [2, 2, 2, 2, 0]);
  for (let k = 0; k < 4; k++) assert.equal(redo(g), true);
  assert.equal(redo(g), false);
  assert.deepEqual(snap(), states[0]);
});

test("F13: a new action after undo clears the redo stack", () => {
  const g = fresh();
  input(g, EMPTY, 4);
  undo(g);
  assert.equal(canRedo(g), true);
  input(g, EMPTY, 1);
  assert.equal(canRedo(g), false);
});

test("F12: remaining count per digit, never negative, 0 when placed 9 times", () => {
  const g = fresh();
  const start = remaining(g);
  for (let d = 1; d <= 9; d++) {
    const placed = [...DEMO_PUZZLE.givens].filter((c) => Number(c) === d).length;
    assert.equal(start[d], 9 - placed, `digit ${d}`);
  }
  input(g, EMPTY, 4);
  assert.equal(remaining(g)[4], start[4] - 1);
  // Fill the whole solution: every digit is done.
  const s = fresh();
  s.cells.forEach((c, i) => c.given || input(s, i, s.solution[i]));
  assert.deepEqual(remaining(s).slice(1), new Array(9).fill(0));
});

test("F15: errorCells lists Pen digits that differ from the solution", () => {
  const g = fresh();
  input(g, EMPTY, 4); // correct
  input(g, 3, 1); // r1c4 should be 6
  assert.deepEqual([...errorCells(g)], [3]);
});

test("a full, correct board is solved and then locked", () => {
  const g = fresh();
  assert.equal(isSolved(g), false);
  g.cells.forEach((c, i) => c.given || input(g, i, g.solution[i]));
  assert.equal(isSolved(g), true);
  assert.equal(input(g, EMPTY, 1), false);
  assert.equal(erase(g, EMPTY), false);
});

test("F11: peers share row, column or block; highlight digit follows the cell or the last digit", () => {
  assert.equal(isPeer(index(0, 0), index(0, 8)), true);
  assert.equal(isPeer(index(0, 0), index(8, 0)), true);
  assert.equal(isPeer(index(0, 0), index(2, 2)), true);
  assert.equal(isPeer(index(0, 0), index(3, 3)), false);
  assert.equal(isPeer(5, 5), false);
  const g = fresh();
  assert.equal(highlightDigit(g, GIVEN, 0), 5);
  assert.equal(highlightDigit(g, GIVEN, 3), 5, "a cell's own digit wins");
  assert.equal(highlightDigit(g, EMPTY, 3), 3);
  assert.equal(highlightDigit(g, null, 7), 7);
  assert.equal(highlightDigit(g, EMPTY, 0), 0);
});

test("F14: Space cycles Pen -> Snyder -> Kandidater -> Pen", () => {
  assert.equal(nextMode("pen"), "snyder");
  assert.equal(nextMode("snyder"), "candidates");
  assert.equal(nextMode("candidates"), "pen");
});

test("Start again clears every digit and note in one undo step, givens stay", () => {
  const g = fresh();
  assert.equal(hasEntries(g), false);
  assert.equal(clearAll(g), false, "nothing to clear is not an action");
  input(g, EMPTY, 4, "pen");
  const other = g.cells.findIndex((c, i) => !c.given && i !== EMPTY);
  input(g, other, 3, "snyder");
  input(g, other, 5, "candidates");
  assert.equal(hasEntries(g), true);
  const steps = g.history.length;
  assert.equal(clearAll(g), true);
  assert.equal(g.history.length, steps + 1);
  assert.equal(hasEntries(g), false);
  assert.equal(g.cells[GIVEN].value, 5);
  assert.equal(undo(g), true);
  assert.equal(g.cells[EMPTY].value, 4);
  assert.deepEqual(maskDigits(g.cells[other].snyder), [3]);
  assert.deepEqual(maskDigits(g.cells[other].candidates), [5]);
});

test("Start again does nothing on a solved puzzle", () => {
  const g = fresh();
  g.cells.forEach((c, i) => { if (!c.given) input(g, i, g.solution[i], "pen"); });
  assert.equal(isSolved(g), true);
  assert.equal(clearAll(g), false);
});
