// Build step 5: notes (PRD F7-F10a). Each requirement is tested on the
// board's state in board-model.js, and the phase 2 places behind the Snyder
// check (F8) are tested on snyderPlaces() in sudoku.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createGame,
  input,
  erase,
  undo,
  redo,
  fillCandidates,
  snyderMarks,
  maskDigits,
  isPeer,
  boxOf,
  index,
} from "../../js/board-model.js";
import { snyderPlaces, candidatesOf, parseGrid } from "../../js/sudoku.js";

// The first puzzle of the bank is the example from PRD 6.3.
const DEMO = JSON.parse(readFileSync("data/puzzles.json", "utf8"))[0];
const fresh = () => createGame(DEMO);
const bit = (d) => 1 << (d - 1);
const placesOf = (poss, digit, block) =>
  [...Array(81).keys()].filter((c) => boxOf(c) === block && poss[c] & bit(digit));

// A grid from [row, col, digit] triples, 0-based rows and columns.
function gridOf(placed) {
  const grid = new Array(81).fill(0);
  for (const [r, c, d] of placed) grid[r * 9 + c] = d;
  return grid;
}
const transpose = (grid) => grid.map((_, i) => grid[(i % 9) * 9 + Math.floor(i / 9)]);

// --- snyderPlaces (phase 2 places, PRD 4.1.1) ------------------------------

test("phase 2 places never exceed the candidates of the placed digits", () => {
  const grid = parseGrid(DEMO.givens);
  const poss = snyderPlaces(grid);
  for (let c = 0; c < 81; c++) assert.equal(poss[c] & ~candidatesOf(grid, c), 0, `cell ${c}`);
  // ...and always keep the solution's digit (no guessing, nothing wrong).
  for (let c = 0; c < 81; c++) if (!grid[c]) assert.ok(poss[c] & bit(Number(DEMO.solution[c])), `cell ${c}`);
});

test("phase 2: a Snyder pair on one line is a wall for its digit", () => {
  // In the demo, 1 has exactly two places in block 4 (r4c2, r6c2): column 2.
  const poss = snyderPlaces(DEMO.givens);
  assert.deepEqual(placesOf(poss, 1, 3), [index(3, 1), index(5, 1)]);
  for (let r = 0; r < 9; r++) {
    if (r >= 3 && r <= 5) continue;
    assert.equal(poss[index(r, 1)] & bit(1), 0, `r${r + 1}c2 must lose 1`);
  }
});

test("phase 2, derivation 2: two equal Snyder pairs in a block form a Hidden Pair", () => {
  // In the demo, 1 and 4 both have the places r4c6 and r6c6 in block 5.
  const grid = parseGrid(DEMO.givens);
  const poss = snyderPlaces(grid);
  const pair = [index(3, 5), index(5, 5)];
  assert.deepEqual(placesOf(poss, 1, 4), pair);
  assert.deepEqual(placesOf(poss, 4, 4), pair);
  assert.deepEqual(maskDigits(candidatesOf(grid, pair[0])), [1, 4, 7], "the placed digits alone allow 7");
  for (const c of pair) assert.deepEqual(maskDigits(poss[c]), [1, 4]);
});

// Digit 1 has Snyder pairs in r1c1/r1c2 (block 1) and r4c1/r4c2 (block 4):
// the same two columns, so block 7 loses 1 in columns 1 and 2.
const STACKED = gridOf([
  [0, 2, 2], [1, 2, 3], [2, 2, 4], // block 1, column 3 full
  [3, 2, 5], [4, 2, 6], [5, 2, 7], // block 4, column 3 full
  [1, 5, 1], [2, 8, 1], // 1 leaves rows 2 and 3
  [4, 4, 1], [5, 7, 1], // 1 leaves rows 5 and 6
]);

test("phase 2, derivation 3: stacked Snyder pairs in one block column", () => {
  const poss = snyderPlaces(STACKED);
  assert.deepEqual(placesOf(poss, 1, 0), [index(0, 0), index(0, 1)]);
  assert.deepEqual(placesOf(poss, 1, 3), [index(3, 0), index(3, 1)]);
  assert.deepEqual(placesOf(poss, 1, 6), [index(6, 2), index(7, 2), index(8, 2)]);
  // Without the derivation, the placed digits and the walls leave 1 open there.
  assert.ok(candidatesOf(STACKED, index(6, 0)) & bit(1));
});

test("phase 2, derivation 3: stacked Snyder pairs in one block row", () => {
  const poss = snyderPlaces(transpose(STACKED));
  assert.deepEqual(placesOf(poss, 1, 0), [index(0, 0), index(1, 0)]);
  assert.deepEqual(placesOf(poss, 1, 1), [index(0, 3), index(1, 3)]);
  assert.deepEqual(placesOf(poss, 1, 2), [index(2, 6), index(2, 7), index(2, 8)]);
});

// --- F7: three note forms, any time ----------------------------------------

test("F7: a cell can hold Snyder notes for several digits, next to candidates", () => {
  const g = fresh();
  const i = index(0, 2);
  input(g, i, 2, "snyder");
  input(g, i, 9, "snyder");
  input(g, i, 4, "snyder");
  input(g, i, 1, "candidates");
  input(g, i, 2, "candidates");
  assert.deepEqual(maskDigits(g.cells[i].snyder), [2, 4, 9]);
  assert.deepEqual(maskDigits(g.cells[i].candidates), [1, 2]);
});

test("F7: every note form works at the start, before any digit is placed", () => {
  const g = fresh();
  for (const mode of ["snyder", "candidates", "pen"]) assert.equal(input(g, index(0, 2), 4, mode), true, mode);
});

// --- F8: Snyder check ------------------------------------------------------

const marksAt = (g, i) => {
  const m = snyderMarks(g)[i];
  return { bad: maskDigits(m.bad), single: maskDigits(m.single) };
};

test("F8: a note on one of exactly two places passes", () => {
  const g = fresh();
  input(g, index(3, 1), 1, "snyder"); // 1 in block 4: r4c2 and r6c2
  input(g, index(5, 1), 1, "snyder");
  assert.deepEqual(marksAt(g, index(3, 1)), { bad: [], single: [] });
  assert.deepEqual(marksAt(g, index(5, 1)), { bad: [], single: [] });
});

test("F8: a note outside the two places, or for a digit with more places, is marked", () => {
  const g = fresh();
  input(g, index(3, 2), 1, "snyder"); // r4c3 is not one of 1's places
  input(g, index(3, 1), 5, "snyder"); // 5 has six places in block 4
  input(g, index(3, 5), 6, "snyder"); // 6 is placed in block 5 already
  assert.deepEqual(marksAt(g, index(3, 2)).bad, [1]);
  assert.deepEqual(marksAt(g, index(3, 1)).bad, [5]);
  assert.deepEqual(marksAt(g, index(3, 5)).bad, [6]);
});

test("F8: a note on the only place is a reminder of a Hidden Single, not an error", () => {
  const g = fresh();
  input(g, index(2, 0), 1, "snyder"); // 1 has one place in block 1: r3c1
  assert.deepEqual(marksAt(g, index(2, 0)), { bad: [], single: [1] });
});

test("F8: places use phase 2 (walls and derivations), not only the placed digits", () => {
  const grid = parseGrid(DEMO.givens);
  const plain = (d, b) => [...Array(81).keys()].filter((c) => boxOf(c) === b && candidatesOf(grid, c) & bit(d));
  // 5 in block 7: three places by the placed digits, two by phase 2.
  assert.deepEqual(plain(5, 6), [index(6, 2), index(8, 1), index(8, 2)]);
  const g = fresh();
  input(g, index(8, 1), 5, "snyder");
  input(g, index(8, 2), 5, "snyder");
  assert.deepEqual(marksAt(g, index(8, 1)), { bad: [], single: [] });
  assert.deepEqual(marksAt(g, index(8, 2)), { bad: [], single: [] });
  // 7 in block 5: two places by the placed digits, but the Hidden Pair 1/4
  // (derivation 2) takes r4c6, so r4c4 is 7's only place.
  assert.deepEqual(plain(7, 4), [index(3, 3), index(3, 5)]);
  input(g, index(3, 3), 7, "snyder");
  input(g, index(3, 5), 7, "snyder");
  assert.deepEqual(marksAt(g, index(3, 3)), { bad: [], single: [7] });
  assert.deepEqual(marksAt(g, index(3, 5)), { bad: [7], single: [] });
});

test("F8: the user's own notes, right or wrong, never change the check", () => {
  const g = fresh();
  input(g, index(3, 1), 1, "snyder");
  const before = snyderMarks(g)[index(3, 1)];
  // Lots of wrong notes elsewhere, in both forms.
  for (const c of [2, 3, 10, 11, 29, 32, 46, 50]) {
    input(g, c, 7, "snyder");
    input(g, c, 3, "candidates");
  }
  assert.deepEqual(snyderMarks(g)[index(3, 1)], before);
});

test("F8: a placed Pen digit counts as placed, and the check only marks", () => {
  const g = fresh();
  input(g, index(3, 1), 1, "snyder");
  input(g, index(5, 1), 1); // place 1 in the pair's other cell
  input(g, index(3, 1), 1, "snyder"); // the cleanup removed it; write it again
  assert.deepEqual(maskDigits(g.cells[index(3, 1)].snyder), [1], "the note is still written");
  assert.deepEqual(marksAt(g, index(3, 1)).bad, [1]);
});

// --- F9: Snyder push -------------------------------------------------------

test("F9: placing X in one cell of the user's Snyder pair pushes to the other cell", () => {
  const g = fresh();
  const [a, b] = [index(3, 1), index(5, 1)];
  input(g, a, 1, "snyder");
  input(g, b, 1, "snyder");
  assert.equal(g.push, null);
  input(g, a, 1);
  assert.equal(g.push, b);
  // Until the next action.
  input(g, index(0, 2), 4, "candidates");
  assert.equal(g.push, null);
});

test("F9: the push also ends on undo, redo and delete, and is not set without a pair", () => {
  const g = fresh();
  const [a, b] = [index(3, 1), index(5, 1)];
  input(g, a, 1, "snyder");
  input(g, b, 1, "snyder");
  input(g, a, 1);
  undo(g);
  assert.equal(g.push, null);
  redo(g);
  assert.equal(g.push, null);
  undo(g);
  input(g, a, 1);
  erase(g, a);
  assert.equal(g.push, null);

  // Three cells with the note: no pair, no push.
  const h = fresh();
  for (const c of [index(3, 1), index(5, 1), index(4, 1)]) input(h, c, 1, "snyder");
  input(h, index(3, 1), 1);
  assert.equal(h.push, null);
  // A Pen digit outside the pair: no push.
  const k = fresh();
  input(k, a, 1, "snyder");
  input(k, b, 1, "snyder");
  input(k, index(3, 2), 1);
  assert.equal(k.push, null);
  // A pair for another digit: no push.
  input(k, index(3, 2), 1); // toggle off again
  input(k, a, 5);
  assert.equal(k.push, null);
});

// --- F10: fill candidates --------------------------------------------------

test("F10: fill gives every empty cell the candidates its row, column and block allow", () => {
  const g = fresh();
  input(g, index(0, 2), 4); // a Pen digit counts as placed
  input(g, index(0, 3), 9, "candidates"); // will be replaced
  input(g, index(0, 3), 2, "snyder"); // will be kept
  const pen = { ...g.cells[index(0, 2)] };
  assert.equal(fillCandidates(g), true);
  const grid = g.cells.map((c) => c.value);
  g.cells.forEach((c, i) => {
    if (c.value === 0) assert.equal(c.candidates, candidatesOf(grid, i), `cell ${i}`);
  });
  assert.deepEqual(maskDigits(g.cells[index(0, 3)].candidates), maskDigits(candidatesOf(grid, index(0, 3))));
  assert.ok(!maskDigits(g.cells[index(0, 3)].candidates).includes(4), "4 is seen in row 1");
  assert.deepEqual(maskDigits(g.cells[index(0, 3)].snyder), [2], "Snyder notes are kept");
  assert.deepEqual(g.cells[index(0, 2)], pen, "a cell with a Pen digit is not filled");
});

test("F10: fill is one undo step", () => {
  const g = fresh();
  input(g, index(0, 3), 9, "candidates");
  const before = g.cells.map((c) => ({ ...c }));
  fillCandidates(g);
  assert.equal(g.history.length, 2);
  undo(g);
  assert.deepEqual(g.cells, before);
  redo(g);
  assert.ok(g.cells.filter((c) => c.value === 0).every((c) => c.candidates !== 0));
  assert.equal(fillCandidates(g), false, "filling again changes nothing and is no action");
});

// --- F10a: cleanup after a Pen digit ---------------------------------------

test("F10a: a Pen digit removes itself from peer candidates and block Snyder notes", () => {
  const g = fresh();
  fillCandidates(g);
  const i = index(0, 2); // solution 4
  const sameRow = index(0, 5); // row 1, block 2
  const sameBox = index(1, 1); // block 1
  const elsewhere = index(4, 4); // block 5, no peer
  input(g, sameRow, 4, "snyder"); // same row, other block: Snyder note kept
  input(g, sameBox, 4, "snyder"); // same block: Snyder note removed
  input(g, index(3, 2), 4, "snyder"); // same column, other block: kept
  const elsewhereBefore = { ...g.cells[elsewhere] };
  const length = g.history.length;
  input(g, i, 4);
  g.cells.forEach((c, j) => {
    if (isPeer(i, j) && c.value === 0) assert.equal(c.candidates & bit(4), 0, `candidate 4 left in cell ${j}`);
  });
  assert.deepEqual(maskDigits(g.cells[sameBox].snyder), []);
  assert.deepEqual(maskDigits(g.cells[sameRow].snyder), [4]);
  assert.deepEqual(maskDigits(g.cells[index(3, 2)].snyder), [4]);
  assert.deepEqual(g.cells[elsewhere], elsewhereBefore);
  assert.equal(g.history.length, length + 1, "cleanup is part of the same action");
});

test("F10a: undo restores the digit and every cleaned note in one step", () => {
  const g = fresh();
  fillCandidates(g);
  input(g, index(1, 1), 4, "snyder");
  const before = g.cells.map((c) => ({ ...c }));
  input(g, index(0, 2), 4);
  undo(g);
  assert.deepEqual(g.cells, before);
  redo(g);
  assert.equal(g.cells[index(0, 2)].value, 4);
  assert.equal(g.cells[index(1, 1)].snyder & bit(4), 0);
});

test("F10a: removing a Pen digit (toggle) cleans nothing", () => {
  const g = fresh();
  input(g, index(0, 2), 4);
  input(g, index(1, 1), 4, "candidates");
  input(g, index(0, 2), 4); // toggles the digit off
  assert.equal(g.cells[index(0, 2)].value, 0);
  assert.deepEqual(maskDigits(g.cells[index(1, 1)].candidates), [4]);
});
