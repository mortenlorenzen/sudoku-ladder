// The technique pictures (filter help): every picture is a legal fragment of
// a sudoku, its notes agree with its givens, and the move it shows follows
// from what it shows. One technique per tag in PRD 4.1.2, nothing more.
import { test } from "node:test";
import assert from "node:assert/strict";
import { TAG_ORDER, TECHNIQUES } from "../../js/sudoku.js";
import {
  TECHNIQUE_FIGURES, figureGrid, figureNotes, digitMap, cellList, unitCells, seenFree, lineList, areaCells,
} from "../../js/technique-figures.js";

const rowOf = (c) => Math.floor(c / 9);
const colOf = (c) => c % 9;
const boxOf = (c) => Math.floor(rowOf(c) / 3) * 3 + Math.floor(colOf(c) / 3);
const inView = (fig, c) => rowOf(c) >= fig.rows[0] && rowOf(c) <= fig.rows[1] && colOf(c) >= fig.cols[0] && colOf(c) <= fig.cols[1];
const all = TECHNIQUE_FIGURES.flatMap((t) => t.figures.map((fig, i) => ({ tag: t.tag, i, fig })));
const name = ({ tag, i }) => `${tag} #${i + 1}`;

test("one entry per tag, in the order and phase of PRD 4.1.2, with 1–3 pictures", () => {
  assert.deepEqual(TECHNIQUE_FIGURES.map((t) => t.tag), TAG_ORDER);
  const phaseOf = new Map(TECHNIQUES.flatMap((t) => t.tags.map((tag) => [tag, t.phase])));
  for (const t of TECHNIQUE_FIGURES) {
    assert.equal(t.phase, phaseOf.get(t.tag), t.tag);
    assert.ok(t.figures.length >= 1 && t.figures.length <= 3, t.tag);
  }
});

test("givens are legal: no digit twice in a row, column or block, all in view", () => {
  for (const f of all) {
    const grid = figureGrid(f.fig);
    for (let c = 0; c < 81; c++) {
      if (!grid[c]) continue;
      assert.ok(inView(f.fig, c), `${name(f)}: given ${c} out of view`);
      assert.ok(seenFree(grid, c).includes(grid[c]), `${name(f)}: ${grid[c]} twice near cell ${c}`);
    }
  }
});

test("notes, marks and lines sit in view, on the right cells, and agree with the givens", () => {
  for (const f of all) {
    const { fig } = f;
    const grid = figureGrid(fig);
    const notes = figureNotes(fig);
    for (const [c, ds] of notes) {
      assert.ok(inView(fig, c) && !grid[c], `${name(f)}: note in ${c}`);
      for (const d of ds) assert.ok(seenFree(grid, c).includes(d), `${name(f)}: note ${d} in ${c} is seen`);
    }
    for (const key of ["hl", "strike"]) {
      for (const [c, ds] of digitMap(fig[key])) {
        for (const d of ds) assert.ok(notes.get(c)?.includes(d), `${name(f)}: ${key} ${d} in ${c} is not a note`);
      }
    }
    for (const c of cellList(fig.blocked)) assert.ok(inView(fig, c) && !grid[c], `${name(f)}: blocked ${c}`);
    for (const { cell, dir } of lineList(fig.lines)) assert.ok(grid[cell] && "rc".includes(dir), `${name(f)}: line`);
    for (const c of areaCells(fig.area)) if (!inView(fig, c)) assert.fail(`${name(f)}: area out of view`);
    if (fig.target) {
      const [[c, [d]]] = digitMap(fig.target);
      assert.ok(inView(fig, c) && !grid[c], `${name(f)}: target`);
      assert.ok(seenFree(grid, c).includes(d), `${name(f)}: target digit is seen`);
    }
    assert.ok(["easy", "hard", "naked", "hidden", "example"].includes(fig.label), `${name(f)}: label`);
  }
});

// What each picture claims, checked from the givens and the notes alone.
const checks = {
  // The digit has one free place in the unit; every other empty cell sees it or is hatched.
  hidden(fig, grid) {
    const [[target, [d]]] = digitMap(fig.target);
    const free = unitCells(fig.check.unit).filter((c) => !grid[c] && seenFree(grid, c).includes(d));
    assert.deepEqual(free, [target]);
  },
  // The target sees eight different digits.
  naked(fig, grid) {
    const [[target, [d]]] = digitMap(fig.target);
    assert.deepEqual(seenFree(grid, target), [d]);
  },
  // The target's free digits minus those whose Snyder pair lies elsewhere in its block leave one.
  snyder(fig, grid, notes) {
    const [[target, [d]]] = digitMap(fig.target);
    const elsewhere = new Set();
    for (const [c, ds] of notes) if (c !== target && boxOf(c) === boxOf(target)) for (const x of ds) elsewhere.add(x);
    for (const x of elsewhere) {
      const cells = [...notes].filter(([c, ds]) => boxOf(c) === boxOf(target) && ds.includes(x)).map(([c]) => c);
      assert.equal(cells.length, 2, `the note ${x} is a pair`);
    }
    assert.deepEqual(seenFree(grid, target).filter((x) => !elsewhere.has(x)), [d]);
  },
  // Both digits are a Snyder pair in exactly the two cells; anything else there goes.
  "snyder-pair"(fig, grid, notes) {
    const cells = cellList(fig.check.cells);
    for (const d of fig.check.digits) {
      const where = [...notes].filter(([c, ds]) => boxOf(c) === boxOf(cells[0]) && ds.includes(d)).map(([c]) => c);
      assert.deepEqual(where.sort((a, b) => a - b), [...cells].sort((a, b) => a - b));
    }
    for (const [c, ds] of digitMap(fig.strike)) {
      assert.ok(cells.includes(c));
      for (const d of ds) assert.ok(!fig.check.digits.includes(d));
    }
    if (fig.target) {
      const [[target, [d]]] = digitMap(fig.target);
      const left = [...notes].filter(([c, ds]) => ds.includes(d) && !digitMap(fig.strike).get(c)?.includes(d));
      assert.deepEqual(left.map(([c]) => c), [target]);
    }
  },
  // Two pairs of the digit in two blocks of one stack use the same two columns;
  // in the third block the digit is left with the third column.
  stacked(fig, grid, notes) {
    const d = fig.check.digit;
    const cells = [...notes].filter(([, ds]) => ds.includes(d)).map(([c]) => c);
    const boxes = [...new Set(cells.map(boxOf))];
    assert.equal(boxes.length, 2);
    assert.equal(boxes[0] % 3, boxes[1] % 3);
    const colsOf = (b) => [...new Set(cells.filter((c) => boxOf(c) === b).map(colOf))].sort();
    assert.equal(cells.filter((c) => boxOf(c) === boxes[0]).length, 2);
    assert.equal(cells.filter((c) => boxOf(c) === boxes[1]).length, 2);
    assert.deepEqual(colsOf(boxes[0]), colsOf(boxes[1]));
    const [[target, [t]]] = digitMap(fig.target);
    assert.equal(t, d);
    const third = unitCells(`b${boxOf(target)}`);
    assert.ok(!boxes.includes(boxOf(target)) && !colsOf(boxes[0]).includes(colOf(target)));
    const open = third.filter((c) => !grid[c] && !colsOf(boxes[0]).includes(colOf(c)) && seenFree(grid, c).includes(d));
    assert.deepEqual(open, [target]);
  },
  "cand-naked"(fig, grid, notes) {
    const [[target, [d]]] = digitMap(fig.target);
    assert.deepEqual(notes.get(target), [d]);
  },
  "cand-hidden"(fig, grid, notes) {
    const [[target, [d]]] = digitMap(fig.target);
    const where = unitCells(fig.check.unit).filter((c) => notes.get(c)?.includes(d));
    assert.deepEqual(where, [target]);
    assert.ok(notes.get(target).length > 1, "the hidden single has company");
  },
  // The digit's candidates in the block lie on the line; the struck ones are the line outside the block.
  pointing(fig, grid, notes) {
    const { digit, box, line } = fig.check;
    const inBox = unitCells(box).filter((c) => notes.get(c)?.includes(digit));
    assert.ok(inBox.length >= 2 && inBox.every((c) => unitCells(line).includes(c)));
    const out = unitCells(line).filter((c) => !unitCells(box).includes(c) && notes.get(c)?.includes(digit));
    assert.deepEqual([...digitMap(fig.strike).keys()].sort((a, b) => a - b), out);
  },
  // The digit's candidates on the line lie in the block; the struck ones are the block outside the line.
  "box-line"(fig, grid, notes) {
    const { digit, box, line } = fig.check;
    const onLine = unitCells(line).filter((c) => notes.get(c)?.includes(digit));
    assert.ok(onLine.length >= 2 && onLine.every((c) => unitCells(box).includes(c)));
    assert.ok(!unitCells(line).some((c) => grid[c] === digit));
    const out = unitCells(box).filter((c) => !unitCells(line).includes(c) && notes.get(c)?.includes(digit));
    assert.deepEqual([...digitMap(fig.strike).keys()].sort((a, b) => a - b), out);
  },
  // n cells with n digits between them; those digits are struck everywhere else in the unit.
  "naked-subset"(fig, grid, notes) {
    const cells = cellList(fig.check.cells);
    const digits = [...new Set(cells.flatMap((c) => notes.get(c)))].sort();
    assert.equal(digits.length, cells.length);
    for (const c of unitCells(fig.check.unit)) {
      if (cells.includes(c) || !notes.has(c)) continue;
      const hit = notes.get(c).filter((d) => digits.includes(d));
      assert.deepEqual(digitMap(fig.strike).get(c) ?? [], hit, `cell ${c}`);
    }
  },
  // n digits only in the same n cells; every other note in those cells is struck.
  "hidden-subset"(fig, grid, notes) {
    const { digits } = fig.check;
    const cells = unitCells(fig.check.unit).filter((c) => notes.get(c)?.some((d) => digits.includes(d)));
    assert.equal(cells.length, digits.length);
    for (const d of digits) assert.ok(!unitCells(fig.check.unit).some((c) => grid[c] === d));
    for (const c of cells) {
      assert.deepEqual(digitMap(fig.strike).get(c) ?? [], notes.get(c).filter((d) => !digits.includes(d)));
    }
  },
  // The digit has two places in each of two rows, in the same two columns; the rest of the columns go.
  "x-wing"(fig, grid, notes) {
    const { digit, rows, cols } = fig.check;
    for (const r of rows) {
      const where = [...notes].filter(([c, ds]) => rowOf(c) === r && ds.includes(digit)).map(([c]) => colOf(c)).sort();
      assert.deepEqual(where, cols);
      assert.ok(!unitCells(`r${r}`).some((c) => grid[c] === digit));
    }
    const out = [...notes].filter(([c, ds]) => cols.includes(colOf(c)) && !rows.includes(rowOf(c)) && ds.includes(digit)).map(([c]) => c);
    assert.deepEqual([...digitMap(fig.strike).keys()].sort((a, b) => a - b), out.sort((a, b) => a - b));
  },
};

for (const f of all) {
  test(`${name(f)} (${f.fig.label}) shows a real ${f.fig.check.kind} move`, () => {
    checks[f.fig.check.kind](f.fig, figureGrid(f.fig), figureNotes(f.fig));
  });
}
