// Build step 6: solver phases 2 and 3 (d–g), hints in four levels and the
// review after solving (PRD 4.1.1, 4.1.2, F3, F4, F16–F19, N6).
//
// tests/fixtures/ladder.json has at least one fixture for every row of the
// technique table (4.1.2): a puzzle whose rating has the tag, and a board
// (placed digits and, from phase 3, the candidates) where the hint is that
// technique, with the hint's text on all four levels.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  TECHNIQUES,
  TAG_ORDER,
  parseGrid,
  rate,
  solve,
  countSolutions,
  snyderPlaces,
  findCandidateSingle,
  findCandidateWalls,
  findNakedSubset,
  findHiddenSubset,
  findXWing,
  findPhase1Move,
  findPhase2Move,
  findPhase3Move,
  fullCandidates,
  newMemory,
  applyMove,
} from "../../js/sudoku.js";
import { findHint, hintLines, hintLine, hintMarks, madeByUser, reviewSteps, reviewLine, reviewTechniques, reviewIndexes } from "../../js/hints.js";
import { translate } from "../../js/i18n.js";

const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));
const t = (key, params) => translate(da, key, params);
const ladder = JSON.parse(readFileSync("tests/fixtures/ladder.json", "utf8"));
const phase1 = JSON.parse(readFileSync("tests/fixtures/phase1.json", "utf8"));

const ALL = 0x1ff;
const bit = (d) => 1 << (d - 1);
const maskOf = (digits) => [...String(digits)].reduce((m, d) => m | bit(Number(d)), 0);
const candidatesOf = (list) => (list ? list.map((s) => maskOf(s)) : null);

// --- The technique table and the fixtures -------------------------------------

test("4.1.2: every row of the technique table has at least one fixture", () => {
  const rows = new Set(ladder.map((f) => TECHNIQUES.find((t) => t.tags.includes(f.hint_move.technique)).row));
  assert.deepEqual([...rows].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

test("4.1.2: every tag of the table has a fixture whose hint is that technique", () => {
  assert.deepEqual(
    TAG_ORDER.filter((tag) => !ladder.some((f) => f.hint_move.technique === tag)),
    [],
  );
});

for (const f of ladder) {
  test(`fixture ${f.id}: rating has phase ${f.phase} and the tag ${f.tag} (F3, F4)`, () => {
    const r = rate(f.givens);
    assert.equal(r.solved, true);
    assert.equal(r.solution, f.solution);
    assert.equal(r.phase, f.phase);
    assert.equal(r.phase_breaks, f.phase_breaks);
    assert.deepEqual(r.techniques, f.techniques);
    assert.equal(r.steps, f.steps);
    assert.ok(r.techniques.includes(f.tag), `${f.tag} is among the tags`);
    assert.equal(countSolutions(f.givens), 1);
  });

  test(`fixture ${f.id}: the hint is ${f.hint_move.technique} on all four levels (F16, F17)`, () => {
    const hint = findHint({ grid: parseGrid(f.board), solution: parseGrid(f.solution), candidates: candidatesOf(f.candidates) });
    assert.equal(hint.kind, "move");
    const { technique, letter, phase } = hint.move;
    assert.deepEqual({ technique, letter, phase }, f.hint_move);
    assert.deepEqual(hintLines(t, hint, 4), f.hint);
    for (let level = 1; level <= 4; level++) assert.equal(hintLine(t, hint, level), f.hint[level - 1], `level ${level}`);
    // The board's marks grow with the level: area, cells, then the move's cells.
    const m1 = hintMarks(hint, 1), m2 = hintMarks(hint, 2), m3 = hintMarks(hint, 3), m4 = hintMarks(hint, 4);
    assert.equal(m1.area.size + m1.cells.size + m1.targets.size, 0);
    assert.ok(m2.area.size > 0 && m2.cells.size === 0);
    assert.ok(m3.cells.size > 0 && m3.targets.size === 0);
    assert.ok(m4.targets.size > 0);
  });
}

test("F17 level 1: d names the digits that need Snyder notes; phase 3 singles and walls say they are on the candidates", () => {
  const byTag = (tag) => ladder.find((f) => f.hint_move.technique === tag);
  assert.match(byTag("snyder-single").hint[0], /^Prøv d: .*Skriv Snyder-noter for /);
  assert.match(byTag("snyder-hidden-pair").hint[0], /Skriv Snyder-noter for \d og \d\.$/);
  assert.match(byTag("snyder-stacked-pairs").hint[0], /Skriv Snyder-noter for \d\.$/);
  for (const tag of ["candidate-single", "pointing", "box-line"]) assert.match(byTag(tag).hint[0], /på kandidaterne/);
  assert.match(byTag("x-wing").hint[0], /^Prøv g: X-Wing\.$/);
  assert.match(byTag("naked-pair").hint[0], /^Prøv e: /);
  assert.match(byTag("hidden-pair").hint[0], /^Prøv f: /);
});

test("F17 level 2: X-Wing and stacked pairs point to two lines or two blocks", () => {
  const xw = ladder.find((f) => f.hint_move.technique === "x-wing");
  assert.match(xw.hint[1], /^Se på (række \d og række \d|kolonne \d og kolonne \d)\.$/);
  const st = ladder.find((f) => f.hint_move.technique === "snyder-stacked-pairs");
  assert.match(st.hint[1], /^Se på blok \d og blok \d\.$/);
});

// --- Every move is sound -------------------------------------------------------

const allPuzzles = [...ladder, ...phase1.filter((f) => f.solution)];

test("every move agrees with the solution: placements are right, eliminations never remove the solution's digit", () => {
  for (const f of allPuzzles) {
    const { moves } = rate(f.givens);
    const solution = parseGrid(f.solution);
    for (const m of moves) {
      if (m.kind === "place") assert.equal(m.digit, solution[m.cell], `${f.id}: placement at ${m.cell}`);
      else for (const e of m.eliminations) assert.ok(!e.digits.includes(solution[e.cell]), `${f.id}: ${m.technique} at ${e.cell}`);
    }
  }
});

test("4.1.1: a higher phase is used only when no lower phase has a move", () => {
  for (const f of ladder) {
    const grid = parseGrid(f.givens);
    const memory = newMemory();
    for (const [k, move] of rate(f.givens).moves.entries()) {
      if (move.phase >= 2) assert.equal(findPhase1Move(grid), null, `${f.id} step ${k + 1}`);
      if (move.phase === 3) assert.equal(findPhase2Move(grid, memory.elim2), null, `${f.id} step ${k + 1}`);
      if (move.phase === 3 && !memory.cands) memory.cands = fullCandidates(grid);
      applyMove(grid, memory, move);
    }
  }
});

test("phase_breaks counts the moves from the puzzle's own phase (4.1.1)", () => {
  for (const f of ladder.filter((x) => x.phase >= 2)) {
    const r = rate(f.givens);
    assert.equal(r.phase_breaks, r.moves.filter((m) => m.phase === r.phase).length);
    assert.ok(r.phase_breaks >= 1);
  }
});

test("phase 2 eliminations agree with the Snyder check's possible places (one solver, PRD 6.2)", () => {
  for (const f of ladder.filter((f) => f.phase >= 2)) {
    const r = rate(f.givens);
    const steps = reviewSteps(f.givens, r.moves);
    steps.forEach((step, k) => {
      if (!step.move || step.move.phase !== 2 || step.move.kind !== "eliminate") return;
      const places = snyderPlaces(steps[k - 1].grid);
      for (const e of step.move.eliminations) {
        for (const d of e.digits) assert.equal(places[e.cell] & bit(d), 0, `${f.id}: ${d} at ${e.cell}`);
      }
    });
  }
});

// --- Phase 3 finders on hand-made candidates ------------------------------------

const empty = () => new Array(81).fill(0);
const full = () => new Array(81).fill(ALL);

test("7: a candidate single is a Hidden Single (a) first, then a Naked Single (c)", () => {
  const cands = full();
  for (const c of [1, 2, 3, 4, 5, 6, 7, 8]) cands[c] &= ~bit(4); // 4 only at r1c1 in row 1
  const move = findCandidateSingle(empty(), cands);
  assert.deepEqual([move.technique, move.letter, move.phase, move.cell, move.digit], ["candidate-single", "a", 3, 0, 4]);
  const naked = full();
  naked[40] = bit(7);
  const m2 = findCandidateSingle(empty(), naked);
  assert.deepEqual([m2.letter, m2.cell, m2.digit, m2.unit], ["c", 40, 7, null]);
});

test("8: pointing on the candidates removes the digit from the rest of the line", () => {
  const cands = full();
  for (const c of [9, 10, 11, 18, 19, 20]) cands[c] &= ~bit(5); // 5 in block 0 only on row 0
  const move = findCandidateWalls(cands);
  assert.equal(move.technique, "pointing");
  assert.deepEqual(move.cells, [0, 1, 2]);
  assert.deepEqual(move.eliminations.map((e) => e.cell), [3, 4, 5, 6, 7, 8]);
  assert.ok(move.eliminations.every((e) => e.digits.join() === "5"));
});

test("8: box-line on the candidates removes the digit from the rest of the block", () => {
  const cands = full();
  for (const c of [3, 4, 5, 6, 7, 8]) cands[c] &= ~bit(5); // 5 in row 0 only in block 0
  // Make pointing impossible: 5 in every block stays on several lines.
  const move = findCandidateWalls(cands);
  assert.equal(move.technique, "box-line");
  assert.deepEqual(move.cells, [0, 1, 2]);
  assert.deepEqual(move.eliminations.map((e) => e.cell), [9, 10, 11, 18, 19, 20]);
});

test("9: Naked Pair, then Naked Triple", () => {
  const cands = full();
  cands[0] = maskOf(12);
  cands[1] = maskOf(12);
  const pair = findNakedSubset(cands);
  assert.deepEqual([pair.technique, pair.letter, pair.cells.join(), pair.digits.join()], ["naked-pair", "e", "0,1", "1,2"]);
  assert.deepEqual(pair.unit, { type: "block", index: 0 });
  const triple = full();
  triple[0] = maskOf(12);
  triple[4] = maskOf(23);
  triple[8] = maskOf(13);
  const m = findNakedSubset(triple);
  assert.deepEqual([m.technique, m.cells.join(), m.digits.join()], ["naked-triple", "0,4,8", "1,2,3"]);
  assert.deepEqual(m.unit, { type: "row", index: 0 });
  assert.equal(m.eliminations.length, 6);
});

test("10: Hidden Pair, then Hidden Triple", () => {
  const cands = full();
  for (const c of [2, 3, 4, 5, 6, 7, 8]) cands[c] &= ~maskOf(12); // 1 and 2 only at r1c1, r1c2 in row 1
  for (const c of [9, 10, 11, 18, 19, 20]) cands[c] &= ~maskOf(12); // and in block 0
  const pair = findHiddenSubset(empty(), cands);
  assert.deepEqual([pair.technique, pair.letter, pair.cells.join(), pair.digits.join()], ["hidden-pair", "f", "0,1", "1,2"]);
  assert.deepEqual(pair.eliminations, [{ cell: 0, digits: [3, 4, 5, 6, 7, 8, 9] }, { cell: 1, digits: [3, 4, 5, 6, 7, 8, 9] }]);
  const triple = full();
  for (let r = 0; r < 9; r++) if (![0, 4, 8].includes(r)) triple[r * 9] &= ~maskOf(123); // 1, 2, 3 in column 1 only in rows 1, 5, 9
  const m = findHiddenSubset(empty(), triple);
  assert.deepEqual([m.technique, m.cells.join(), m.digits.join()], ["hidden-triple", "0,36,72", "1,2,3"]);
  assert.deepEqual(m.unit, { type: "col", index: 0 });
});

test("11: X-Wing in two rows removes the digit from the two columns", () => {
  const cands = full();
  for (const r of [0, 4]) for (let c = 0; c < 9; c++) if (c !== 1 && c !== 5) cands[r * 9 + c] &= ~bit(6);
  const move = findXWing(cands);
  assert.deepEqual([move.technique, move.letter, move.digits.join()], ["x-wing", "g", "6"]);
  assert.deepEqual(move.cells, [1, 5, 37, 41]);
  assert.deepEqual(move.areas, [{ type: "row", index: 0 }, { type: "row", index: 4 }]);
  assert.equal(move.eliminations.length, 14);
  assert.ok(move.eliminations.every((e) => [1, 5].includes(e.cell % 9)));
});

test("phase 3 follows the table's order: a single before a wall before e, f and g", () => {
  const cands = full();
  cands[0] = maskOf(12);
  cands[1] = maskOf(12); // a Naked Pair (e) in block 1
  for (const c of [39, 40, 41, 48, 49, 50]) cands[c] &= ~bit(5); // a pointing wall (a) in block 5
  assert.equal(findPhase3Move(empty(), cands).technique, "pointing");
  cands[40] = bit(7);
  assert.equal(findPhase3Move(empty(), cands).technique, "candidate-single");
});

// --- Hints (F16–F18) ---------------------------------------------------------------

test("F18: a wrong Pen digit comes first, on all four levels", () => {
  const f = phase1[0];
  const grid = parseGrid(f.givens);
  const solution = parseGrid(f.solution);
  const cell = grid.indexOf(0);
  grid[cell] = (solution[cell] % 9) + 1; // wrong
  const hint = findHint({ grid, solution });
  assert.equal(hint.kind, "error");
  assert.deepEqual(hintLines(t, hint, 4), [
    "Et tal på brættet er forkert.",
    "Se på blok 1.",
    "Se på r1k3.",
    `Slet ${grid[cell]} i r1k3.`,
  ]);
});

test("F16: the hint uses the placed digits and ignores the user's Snyder notes and empty candidates", () => {
  const f = phase1[0];
  const hint = findHint({ grid: parseGrid(f.givens), solution: parseGrid(f.solution), candidates: new Array(81).fill(0) });
  assert.equal(hint.kind, "move");
  assert.equal(hint.move.technique, "hidden-single");
  assert.equal(hint.move.letter, "a");
});

test("F16: an elimination the user has already made in the candidates is skipped", () => {
  const f = ladder.find((x) => x.hint_move.technique === "x-wing");
  const grid = parseGrid(f.board);
  const solution = parseGrid(f.solution);
  const cands = candidatesOf(f.candidates);
  const first = findHint({ grid, solution, candidates: cands });
  assert.equal(first.move.technique, "x-wing");
  assert.equal(madeByUser(first.move, cands), false);
  // Make the X-Wing's eliminations in the user's candidates: the hint moves on.
  const after = cands.slice();
  for (const e of first.move.eliminations) for (const d of e.digits) after[e.cell] &= ~bit(d);
  assert.equal(madeByUser(first.move, after), true);
  const next = findHint({ grid, solution, candidates: after });
  assert.notDeepEqual(next.move, first.move);
  // Without the user's candidates, the hint starts over from the placed digits.
  const fresh = findHint({ grid, solution });
  assert.notEqual(fresh.move.technique, "x-wing");
});

test("F16: a cell without candidates has not had anything eliminated", () => {
  const move = { kind: "eliminate", eliminations: [{ cell: 3, digits: [5] }] };
  const cands = new Array(81).fill(0);
  assert.equal(madeByUser(move, cands), false);
  cands[3] = maskOf(5);
  assert.equal(madeByUser(move, cands), false);
  cands[3] = maskOf(12);
  assert.equal(madeByUser(move, cands), true);
});

test("F16/F6: outside the ladder the hint says so when the solver gets stuck", () => {
  // A well-known puzzle that needs techniques beyond a–g: no move at all.
  const givens = "800000000003600000070090200050007000000045700000100030001000068008500010090000400";
  assert.equal(countSolutions(givens), 1);
  assert.equal(solve(givens).moves.length, 0);
  const grid = parseGrid(givens);
  const hint = findHint({ grid, solution: grid });
  assert.equal(hint.kind, "none");
  assert.deepEqual(hintLines(t, hint, 4), [t("hint.none")]);
  assert.equal(hintMarks(hint, 4).targets.size, 0);
});

// --- N6: a hint in under 20 ms for every step of every fixture -------------------

test("N6: every hint is found in under 20 ms, for each step of each fixture's solution", () => {
  let worst = 0;
  for (const f of allPuzzles) {
    const solution = parseGrid(f.solution);
    for (const step of reviewSteps(f.givens, rate(f.givens).moves)) {
      if (!step.grid.includes(0)) continue;
      for (const candidates of [null, step.candidates]) {
        const t0 = performance.now();
        findHint({ grid: step.grid, solution, candidates });
        worst = Math.max(worst, performance.now() - t0);
      }
    }
  }
  assert.ok(worst < 20, `slowest hint took ${worst.toFixed(1)} ms`);
});

// --- Review after solving (F19) ---------------------------------------------------

test("F19: the review starts at the givens and ends at the solution, one step per move", () => {
  for (const f of ladder) {
    const r = rate(f.givens);
    const steps = reviewSteps(f.givens, r.moves);
    assert.equal(steps.length, r.moves.length + 1);
    assert.equal(steps[0].grid.join(""), f.givens);
    assert.equal(steps.at(-1).grid.join(""), f.solution);
    assert.equal(steps[0].move, null);
  }
});

test("F19: each step names the technique and its letter", () => {
  const f = ladder.find((x) => x.phase === 3);
  const r = rate(f.givens);
  const steps = reviewSteps(f.givens, r.moves);
  assert.equal(reviewLine(t, steps[0], 0, r.moves.length), `Start: de givne tal. Solveren løser opgaven i ${r.moves.length} trin.`);
  steps.slice(1).forEach((step, i) => {
    const line = reviewLine(t, step, i + 1, r.moves.length);
    assert.ok(line.startsWith(`Trin ${i + 1} af ${r.moves.length}: ${t(`technique.${step.move.technique}`)} (${step.move.letter}).`), line);
  });
  const p1 = phase1[0];
  const s1 = reviewSteps(p1.givens, rate(p1.givens).moves);
  assert.equal(reviewLine(t, s1[1], 1, 51), "Trin 1 af 51: Hidden Single (a). " + hintLine(t, { kind: "move", move: s1[1].move, areas: [], cells: [] }, 4));
});

test("F19: phase 3 steps carry the solver's candidates, earlier steps none", () => {
  const f = ladder.find((x) => x.phase === 3);
  const steps = reviewSteps(f.givens, rate(f.givens).moves);
  const first3 = steps.findIndex((s) => s.move && s.move.phase === 3);
  assert.ok(first3 > 0);
  assert.equal(steps[first3 - 1].candidates, null);
  assert.ok(steps[first3].candidates.some((m) => m !== 0));
});

test("F19: the step list can be narrowed to one technique, with counts in order of first use", () => {
  const f = ladder.find((x) => x.phase === 3);
  const steps = reviewSteps(f.givens, rate(f.givens).moves);
  const techs = reviewTechniques(steps);
  assert.equal(techs.reduce((n, x) => n + x.count, 0), steps.length - 1);
  assert.equal(techs[0].technique, steps[1].move.technique);
  assert.equal(new Set(techs.map((x) => x.technique)).size, techs.length);
  assert.deepEqual(reviewIndexes(steps), [...steps.keys()]);
  for (const x of techs) {
    const idx = reviewIndexes(steps, x.technique);
    assert.equal(idx.length, x.count);
    assert.ok(idx.every((i) => steps[i].move.technique === x.technique && steps[i].move.letter === x.letter));
  }
});
