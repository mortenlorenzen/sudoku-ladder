// Build step 3: solver phase 1 (a–c), rate() and countSolutions()
// (PRD 4.1.1, 4.1.2, F2, F3 and F4 for phase 1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  TECHNIQUES,
  TAG_ORDER,
  parseGrid,
  candidatesOf,
  findHiddenSingle,
  findNearFullSingle,
  findNakedSingle,
  findMove,
  solve,
  rate,
  countSolutions,
  rowOf,
  colOf,
  blockOf,
} from "../../js/sudoku.js";
// The first puzzle of the bank is the example from PRD 6.3.
const DEMO_PUZZLE = JSON.parse(readFileSync("data/puzzles.json", "utf8"))[0];

const fixtures = JSON.parse(readFileSync("tests/fixtures/phase1.json", "utf8"));

// A grid from [row, col, digit] triples, 0-based rows and columns.
function gridOf(placed) {
  const grid = new Array(81).fill(0);
  for (const [r, c, d] of placed) grid[r * 9 + c] = d;
  return grid;
}

function isValidSolution(givens, solution) {
  const g = parseGrid(givens);
  const s = parseGrid(solution);
  if (s.includes(0) || g.some((d, i) => d && d !== s[i])) return false;
  const units = [];
  for (let i = 0; i < 9; i++) {
    units.push(s.filter((_, c) => rowOf(c) === i), s.filter((_, c) => colOf(c) === i), s.filter((_, c) => blockOf(c) === i));
  }
  return units.every((u) => new Set(u).size === 9);
}

// --- The technique table (PRD 4.1.2) ---------------------------------------

test("the technique table has the 11 rows of PRD 4.1.2 in order", () => {
  assert.deepEqual(TECHNIQUES.map((t) => t.row), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(TAG_ORDER, [
    "hidden-single", "near-full-single", "naked-single",
    "snyder-single", "snyder-hidden-pair", "snyder-stacked-pairs",
    "candidate-single", "pointing", "box-line", "naked-pair", "naked-triple",
    "hidden-pair", "hidden-triple", "x-wing",
  ]);
  assert.deepEqual(TECHNIQUES.slice(0, 3).map((t) => [t.letter, t.phase, t.move]), [
    ["a", 1, "place"], ["b", 1, "place"], ["c", 1, "place"],
  ]);
});

// --- Grids -----------------------------------------------------------------

test("parseGrid accepts 0 and . for empty cells and rejects anything else", () => {
  const dots = DEMO_PUZZLE.givens.replaceAll("0", ".");
  assert.deepEqual(parseGrid(dots), parseGrid(DEMO_PUZZLE.givens));
  assert.equal(parseGrid(DEMO_PUZZLE.givens)[0], 5);
  assert.throws(() => parseGrid("123"));
  assert.throws(() => parseGrid("x".repeat(81)));
  assert.throws(() => parseGrid(new Array(80).fill(0)));
});

test("candidates come from the placed digits in row, column and block", () => {
  const grid = gridOf([[0, 8, 1], [8, 0, 2], [1, 1, 3]]);
  assert.equal(candidatesOf(grid, 0), 0x1ff & ~(1 | 2 | 4));
  assert.equal(candidatesOf(grid, 8), 0, "a filled cell has no candidates");
});

// --- Technique a: Hidden Single, with and without walls ---------------------

test("a: a Hidden Single without walls is found in its block", () => {
  // 1 is in rows 1 and 2 and in columns 1 and 2 elsewhere, so in block 0
  // only r0c0 is left.
  const grid = gridOf([[1, 4, 1], [2, 7, 1], [4, 1, 1], [7, 2, 1]]);
  const move = findHiddenSingle(grid);
  assert.deepEqual(
    { cell: move.cell, digit: move.digit, unit: move.unit, tags: move.tags, letter: move.letter, phase: move.phase },
    { cell: 0, digit: 1, unit: { type: "block", index: 0 }, tags: ["hidden-single"], letter: "a", phase: 1 },
  );
});

test("a: a pointing wall for the same digit reveals a Hidden Single", () => {
  // 1 is in row 1 (r1c5) and row 2 (r2c8), and r0c1 is filled, so block 0
  // has r0c0 and r0c2 for 1. Block 6 has columns 0 and 1 filled, so its 1
  // must be in column 2: a wall that removes 1 from r0c2. Block 0 is then
  // left with r0c0 only.
  const grid = gridOf([
    [1, 5, 1], [2, 8, 1], [0, 1, 8],
    [6, 0, 2], [7, 0, 3], [8, 0, 4], [6, 1, 5], [7, 1, 6], [8, 1, 7],
  ]);
  assert.equal(findHiddenSingle(grid, { walls: false }), null, "no single without the wall");
  const move = findHiddenSingle(grid);
  assert.equal(move.cell, 0);
  assert.equal(move.digit, 1);
  assert.deepEqual(move.unit, { type: "block", index: 0 });
  assert.deepEqual(move.tags, ["hidden-single", "pointing"]);
});

test("a: a box-line wall for the same digit reveals a Hidden Single", () => {
  // Column 0 is filled from row 2 down, so 1 in column 0 is in block 0: a
  // wall that removes 1 from the rest of block 0 (columns 1 and 2). Row 1 has
  // c3–c8 filled, so 1 in row 1 is in block 0 too: a second wall that removes
  // 1 from rows 0 and 2 of block 0. Only r1c0 is left in block 0.
  const grid = gridOf([
    [2, 0, 2], [3, 0, 3], [4, 0, 4], [5, 0, 5], [6, 0, 6], [7, 0, 7], [8, 0, 8],
    [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 6, 5], [1, 7, 6], [1, 8, 7],
  ]);
  assert.equal(findHiddenSingle(grid, { walls: false }), null, "no single without the wall");
  const move = findHiddenSingle(grid);
  assert.equal(move.cell, 9);
  assert.equal(move.digit, 1);
  assert.deepEqual(move.unit, { type: "block", index: 0 });
  assert.deepEqual(move.tags, ["hidden-single", "box-line"]);
});

test("a: walls are for one digit only and are never moves themselves", () => {
  // In the box-line position above, the solver places 1 and nothing else
  // from the wall: the next move is about another digit or another cell.
  const grid = gridOf([
    [2, 0, 2], [3, 0, 3], [4, 0, 4], [5, 0, 5], [6, 0, 6], [7, 0, 7], [8, 0, 8],
    [1, 3, 2], [1, 4, 3], [1, 5, 4], [1, 6, 5], [1, 7, 6], [1, 8, 7],
  ]);
  const before = grid.slice();
  findHiddenSingle(grid);
  assert.deepEqual(grid, before, "finding a move does not change the grid");
  const { moves } = solve(grid);
  assert.ok(moves.filter((m) => m.phase === 1).every((m) => m.kind === "place"), "phase 1 has only placements");
});

test("a comes before b: a single in a nearly full area is tagged hidden-single", () => {
  // Row 0 misses only 9 at r0c8: both a and b see it, and a wins.
  const grid = gridOf([[0, 0, 1], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 7], [0, 7, 8]]);
  const move = findMove(grid);
  assert.equal(move.cell, 8);
  assert.equal(move.digit, 9);
  assert.deepEqual(move.tags, ["hidden-single"]);
});

// --- Technique b and c: Naked Singles ---------------------------------------

test("b: a Naked Single in a row with 2 empty cells", () => {
  // Row 0 misses 8 and 9 at c7 and c8; 9 in column 7 leaves 8 at r0c7.
  const grid = gridOf([[0, 0, 1], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 6], [0, 6, 7], [5, 7, 9]]);
  const move = findNearFullSingle(grid);
  assert.deepEqual(
    { cell: move.cell, digit: move.digit, unit: move.unit, tags: move.tags, letter: move.letter },
    { cell: 7, digit: 8, unit: { type: "row", index: 0 }, tags: ["near-full-single"], letter: "b" },
  );
});

test("b: only areas with 1–3 empty cells count", () => {
  // r4c4 sees 1–8, but its row, column and block all have more than 3
  // empty cells: that is c, not b.
  const grid = gridOf([[4, 0, 1], [4, 1, 2], [0, 4, 3], [1, 4, 4], [3, 3, 5], [5, 5, 6], [3, 5, 7], [5, 3, 8]]);
  assert.equal(findNearFullSingle(grid), null);
  const move = findNakedSingle(grid);
  assert.deepEqual(
    { cell: move.cell, digit: move.digit, unit: move.unit, tags: move.tags, letter: move.letter },
    { cell: 40, digit: 9, unit: null, tags: ["naked-single"], letter: "c" },
  );
});

test("c: Naked Singles do not use walls", () => {
  // In the pointing position, 1 is walled out of r0c2, but r0c2 still has
  // many candidates by the placed digits.
  const grid = gridOf([
    [1, 5, 1], [2, 8, 1], [0, 1, 8],
    [6, 0, 2], [7, 0, 3], [8, 0, 4], [6, 1, 5], [7, 1, 6], [8, 1, 7],
  ]);
  assert.ok(candidatesOf(grid, 2) & 1, "1 is still a candidate of r0c2");
  assert.equal(findNakedSingle(grid), null);
});

// --- rate() on the fixtures (F3 and F4 for phase 1, and a puzzle outside the ladder)

for (const f of fixtures) {
  test(`rate: fixture ${f.id} has phase ${f.phase}, its tags and ${f.steps} steps`, () => {
    const r = rate(f.givens);
    assert.equal(r.phase, f.phase);
    assert.equal(r.phase_breaks, f.phase_breaks);
    assert.deepEqual(r.techniques, f.techniques);
    assert.equal(r.steps, f.steps);
    assert.equal(r.solution, f.solution);
    assert.equal(r.solved, f.phase !== null);
    const byTags = {};
    for (const m of r.moves) byTags[m.tags.join("+")] = (byTags[m.tags.join("+")] ?? 0) + 1;
    assert.deepEqual(byTags, f.moves_by_tags);
  });

  test(`fixture ${f.id} has exactly one solution (F2)`, () => {
    assert.equal(countSolutions(f.givens), 1);
    if (f.solution) assert.ok(isValidSolution(f.givens, f.solution));
  });
}

test("rate: the PRD 6.3 example matches the data model exactly", () => {
  const { solution, phase, phase_breaks, techniques, steps } = rate(DEMO_PUZZLE.givens);
  assert.deepEqual(
    { givens: DEMO_PUZZLE.givens, solution, phase, phase_breaks, techniques, steps },
    {
      givens: "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
      solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
      phase: 1,
      phase_breaks: 0,
      techniques: ["hidden-single"],
      steps: 51,
    },
  );
  assert.equal(solution, DEMO_PUZZLE.solution, "the bank's p0001 agrees with the solver");
});

test("rate: every move is forced, so each placement agrees with the solution", () => {
  for (const f of fixtures.filter((f) => f.solution)) {
    const { moves } = rate(f.givens);
    const solution = parseGrid(f.solution);
    for (const m of moves) assert.equal(m.digit, solution[m.cell], `${f.id}: move at cell ${m.cell}`);
    assert.ok(moves.every((m) => m.phase === 1));
    assert.equal(moves.length, parseGrid(f.givens).filter((d) => d === 0).length, "phase 1: one step per empty cell");
  }
});

test("rate: a puzzle with several solutions is not solved and has no phase", () => {
  const r = rate("0".repeat(81));
  assert.equal(r.solved, false);
  assert.equal(r.phase, null);
  assert.equal(r.solution, null);
  assert.equal(r.steps, 0);
});

test("rate does not change its input", () => {
  const grid = parseGrid(DEMO_PUZZLE.givens);
  const copy = grid.slice();
  rate(grid);
  assert.deepEqual(grid, copy);
});

// --- countSolutions() (F2) --------------------------------------------------

test("countSolutions counts up to the limit", () => {
  assert.equal(countSolutions(DEMO_PUZZLE.givens), 1);
  assert.equal(countSolutions("0".repeat(81)), 2, "default limit is 2");
  assert.equal(countSolutions("0".repeat(81), 5), 5);
  assert.equal(countSolutions("0".repeat(81), 1), 1);
  assert.equal(countSolutions(DEMO_PUZZLE.solution), 1, "a full grid is its own solution");
});

test("countSolutions finds 0 for contradictory givens", () => {
  // Two 5s in row 0.
  assert.equal(countSolutions("55" + "0".repeat(79)), 0);
  // No repeated digit, but r0c0 has no candidate left: row 0 has 1–8, and
  // 9 is in column 0.
  assert.equal(countSolutions("012345678" + "900000000" + "0".repeat(63)), 0);
});

test("countSolutions finds 2 when a solved grid loses a swappable rectangle", () => {
  // Empty four cells r1c1, r1c2, r2c1, r2c2 (r1 and r2 in the same band)
  // that hold a, b / b, a in the PRD 6.3 solution. Swapping a and b gives a
  // second solution, so the count reaches the limit 2.
  const s = parseGrid(DEMO_PUZZLE.solution);
  let found = false;
  for (let r1 = 0; r1 < 9 && !found; r1++) {
    for (let r2 = r1 + 1; r2 < 9 && !found; r2++) {
      if (Math.floor(r1 / 3) !== Math.floor(r2 / 3)) continue;
      for (let c1 = 0; c1 < 9 && !found; c1++) {
        for (let c2 = c1 + 1; c2 < 9 && !found; c2++) {
          const [a, b, c, d] = [r1 * 9 + c1, r1 * 9 + c2, r2 * 9 + c1, r2 * 9 + c2];
          if (s[a] === s[d] && s[b] === s[c] && s[a] !== s[b]) {
            const g = s.slice();
            g[a] = g[b] = g[c] = g[d] = 0;
            assert.equal(countSolutions(g), 2);
            found = true;
          }
        }
      }
    }
  }
  assert.ok(found, "the solution has a swappable rectangle");
});

test("countSolutions never feeds the solver: solve() stops instead of guessing", () => {
  const fixture = fixtures.find((f) => f.phase === null);
  const { solved, grid } = solve(fixture.givens);
  assert.equal(solved, false);
  assert.ok(grid.includes(0));
  assert.equal(rate(grid).solved, false, "a fresh solver from where it stopped gets stuck too");
});
