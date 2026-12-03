// Build steps 4 and 6: the puzzle bank (PRD F1, 6.1, 6.3, 11.1) and the bank
// test, plus the filter and sort logic of the puzzle picker (F5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { rate, countSolutions, TAG_ORDER } from "../../js/sudoku.js";
import { bankPhases, bankTags, filterPuzzles, sortPuzzles, pickerList, STATUSES } from "../../js/bank.js";
import { generate, formatBank, prng, PRD_EXAMPLE, idOf, TARGET } from "../../scripts/generate-puzzles.mjs";

const BANK_FILE = "data/puzzles.json";
const text = readFileSync(BANK_FILE, "utf8");
const bank = JSON.parse(text);
const KEYS = ["id", "givens", "solution", "phase", "phase_breaks", "techniques", "steps"];

// FNV-1a of the lines of p0001–p0300 in data/puzzles.json as committed in build step 4.
const hash = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h;
};
const STEP4_HASH = 1204885459;

// --- the bank -----------------------------------------------------------------

test("F1/11.1: the bank has 300 puzzles in each phase, phase 1 first", () => {
  assert.deepEqual(TARGET, { 1: 300, 2: 300, 3: 300 });
  assert.equal(bank.length, 900);
  for (const phase of [1, 2, 3]) assert.equal(bank.filter((p) => p.phase === phase).length, 300, `phase ${phase}`);
  assert.deepEqual(bank.map((p) => p.phase), [...Array(300).fill(1), ...Array(300).fill(2), ...Array(300).fill(3)]);
});

test("6.1: ids never change: p0001–p0300 are the lines committed in build step 4", () => {
  const first = text.split("\n").slice(1, 301).map((line) => line.replace(/,$/, ""));
  assert.equal(hash(first.join("\n")), STEP4_HASH);
});

test("6.3: every entry has exactly the fields of the data model", () => {
  for (const p of bank) {
    assert.deepEqual(Object.keys(p), KEYS, p.id);
    assert.match(p.givens, /^[0-9]{81}$/, p.id);
    assert.match(p.solution, /^[1-9]{81}$/, p.id);
  }
});

test("6.3: the bank is an array sorted by id, ids p0001 upwards without gaps", () => {
  assert.deepEqual(
    bank.map((p) => p.id),
    bank.map((_, i) => idOf(i + 1)),
  );
});

test("the bank has no puzzle twice", () => {
  assert.equal(new Set(bank.map((p) => p.givens)).size, bank.length);
});

test("6.3: p0001 is the PRD example with the data model's values", () => {
  assert.deepEqual(bank[0], {
    id: "p0001",
    givens: PRD_EXAMPLE,
    solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
    phase: 1,
    phase_breaks: 0,
    techniques: ["hidden-single"],
    steps: 51,
  });
});

// The bank test from PRD 6.1: re-rate the whole bank with sudoku.js and fail
// if phase, tags, phase_breaks, steps or solution differ, or if a puzzle does
// not have exactly one solution.
test("6.1 bank test: every puzzle is rated again and agrees with the solver", () => {
  const diffs = [];
  for (const p of bank) {
    const r = rate(p.givens);
    const got = { solution: r.solution, phase: r.phase, phase_breaks: r.phase_breaks, techniques: r.techniques, steps: r.steps };
    const want = { solution: p.solution, phase: p.phase, phase_breaks: p.phase_breaks, techniques: p.techniques, steps: p.steps };
    try {
      assert.deepEqual(got, want);
    } catch {
      diffs.push(`${p.id}: stored ${JSON.stringify(want)}, solver ${JSON.stringify(got)}`);
    }
  }
  assert.deepEqual(diffs, []);
});

test("6.1 bank test / F2: every puzzle has exactly one solution", () => {
  const bad = bank.filter((p) => countSolutions(p.givens) !== 1).map((p) => p.id);
  assert.deepEqual(bad, []);
});

test("the solution keeps the givens and repeats no digit in a unit", () => {
  for (const p of bank) {
    for (let i = 0; i < 81; i++) if (p.givens[i] !== "0") assert.equal(p.solution[i], p.givens[i], p.id);
    assert.equal(countSolutions(p.solution), 1, p.id);
  }
});

test("4.1.1: steps is the number of empty cells plus the eliminations; phase 1 only places digits", () => {
  for (const p of bank) {
    const empties = [...p.givens].filter((c) => c === "0").length;
    if (p.phase === 1) assert.equal(p.steps, empties, p.id);
    else assert.ok(p.steps >= empties, p.id);
  }
  // Phase 3 always eliminates: a placement from the candidates alone would
  // have been a phase 1 single.
  for (const p of bank.filter((p) => p.phase === 3)) assert.ok(p.steps > [...p.givens].filter((c) => c === "0").length, p.id);
});

test("4.1.1: phase 1 has no breakthroughs; phases 2 and 3 have at least one", () => {
  for (const p of bank) {
    if (p.phase === 1) assert.equal(p.phase_breaks, 0, p.id);
    else assert.ok(p.phase_breaks >= 1, p.id);
  }
});

test("F4/F5: every tag of the table is in the bank, so the tag filter can train each one", () => {
  assert.deepEqual(bankTags(bank), TAG_ORDER);
  assert.deepEqual(bankTags(bank.filter((p) => p.phase === 1)), ["hidden-single", "near-full-single", "naked-single", "pointing", "box-line"]);
  for (const p of bank.filter((p) => p.phase === 2)) assert.ok(p.techniques.some((tag) => tag.startsWith("snyder-")), p.id);
  for (const p of bank.filter((p) => p.phase === 3)) assert.ok(p.techniques.includes("candidate-single") || p.techniques.some((tag) => ["pointing", "box-line", "naked-pair", "naked-triple", "hidden-pair", "hidden-triple", "x-wing"].includes(tag)), p.id);
});

test("6.1: the generator is reproducible: the same seed gives the committed file (phase 1 in full, then 10 of phases 2 and 3)", () => {
  // Each phase has its own PRNG, so a short run gives the same first puzzles
  // of each phase as the full run. The full run takes a few minutes.
  const { bank: again, complete } = generate({ target: { 1: 300, 2: 10, 3: 10 } });
  assert.equal(complete, true);
  const strip = ({ id, ...rest }) => rest;
  for (const phase of [1, 2, 3]) {
    const want = bank.filter((p) => p.phase === phase).slice(0, phase === 1 ? 300 : 10).map(strip);
    assert.deepEqual(again.filter((p) => p.phase === phase).map(strip), want, `phase ${phase}`);
  }
  assert.equal(formatBank(again.slice(0, 300)), formatBank(bank.slice(0, 300)));
});

test("6.1: the generator keeps existing ids and only appends", () => {
  const first = bank.slice(0, 10);
  const { bank: grown } = generate({ existing: first, target: { 1: 12 } });
  assert.deepEqual(grown.slice(0, 10), first);
  assert.equal(grown.length, 12);
  assert.deepEqual(grown.slice(10).map((p) => p.id), ["p0011", "p0012"]);
  for (const p of grown.slice(10)) assert.ok(!first.some((q) => q.givens === p.givens));
});

test("6.1: the generator stops at the time limit and returns what it has", () => {
  const { bank: partial, complete } = generate({ target: { 1: 300 }, timeLimitMs: -1 });
  assert.equal(complete, false);
  assert.ok(partial.length < 300);
});

test("the seeded PRNG is deterministic", () => {
  const a = prng(42), b = prng(42);
  const xs = Array.from({ length: 5 }, a);
  assert.deepEqual(Array.from({ length: 5 }, b), xs);
  assert.ok(xs.every((x) => x >= 0 && x < 1));
});

test("N5: the bank is small (under 350 KB of the 1 MB budget for the app's own files)", () => {
  assert.ok(statSync(BANK_FILE).size < 350 * 1024);
});

// --- picker logic (F5) ----------------------------------------------------------

const p = (id, phase, phase_breaks, techniques) => ({ id, phase, phase_breaks, techniques });
const sample = [
  p("p0005", 2, 5, ["hidden-single", "snyder-single"]),
  p("p0001", 1, 0, ["hidden-single"]),
  p("p0004", 3, 1, ["hidden-single", "naked-pair"]),
  p("p0002", 1, 0, ["hidden-single", "pointing"]),
  p("p0003", 2, 1, ["hidden-single", "pointing", "snyder-single"]),
];
const ids = (list) => list.map((x) => x.id);

test("F5: sorted by phase, then phase_breaks, then id", () => {
  assert.deepEqual(ids(sortPuzzles(sample)), ["p0001", "p0002", "p0003", "p0005", "p0004"]);
  assert.deepEqual(ids(sample), ["p0005", "p0001", "p0004", "p0002", "p0003"], "sorting does not change the input");
});

test("F5: no filter shows everything", () => {
  assert.equal(pickerList(sample, {}).length, 5);
  assert.equal(pickerList(sample, { phases: [], tags: [] }).length, 5);
});

test("F5: filter by phase, one or several", () => {
  assert.deepEqual(ids(pickerList(sample, { phases: [2] })), ["p0003", "p0005"]);
  assert.deepEqual(ids(pickerList(sample, { phases: [1, 3] })), ["p0001", "p0002", "p0004"]);
});

test("F5: filter by one or more tags (a puzzle must have all of them)", () => {
  assert.deepEqual(ids(pickerList(sample, { tags: ["pointing"] })), ["p0002", "p0003"]);
  assert.deepEqual(ids(pickerList(sample, { tags: ["pointing", "snyder-single"] })), ["p0003"]);
  assert.deepEqual(ids(pickerList(sample, { tags: ["x-wing"] })), []);
});

test("F5: phase and tags together", () => {
  assert.deepEqual(ids(filterPuzzles(sample, { phases: [1], tags: ["pointing"] })), ["p0002"]);
});

test("F5: filter by status: solved, in progress, or either", () => {
  const status = { p0001: ["solved"], p0003: ["playing"], p0004: ["solved", "playing"] };
  const statusOf = (id) => status[id] ?? [];
  assert.deepEqual(ids(pickerList(sample, { status: ["solved"], statusOf })), ["p0001", "p0004"]);
  assert.deepEqual(ids(pickerList(sample, { status: ["playing"], statusOf })), ["p0003", "p0004"]);
  assert.deepEqual(ids(pickerList(sample, { status: ["solved", "playing"], statusOf })), ["p0001", "p0003", "p0004"]);
  assert.deepEqual(ids(pickerList(sample, { status: ["solved"], phases: [1], statusOf })), ["p0001"]);
  assert.equal(pickerList(sample, { status: [], statusOf }).length, 5);
  assert.deepEqual(STATUSES, ["solved", "playing"]);
});

test("F5: phases and tags offered are those in the bank, tags in table order", () => {
  assert.deepEqual(bankPhases(sample), [1, 2, 3]);
  assert.deepEqual(bankTags(sample), ["hidden-single", "snyder-single", "pointing", "naked-pair"]);
  assert.deepEqual(bankPhases(bank), [1, 2, 3]);
});

test("the real bank in picker order starts with p0001", () => {
  assert.equal(pickerList(bank, {})[0].id, "p0001");
});

test("N10: every tag in the table has a name in i18n/da.json", () => {
  const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));
  const missing = TAG_ORDER.filter((tag) => !(`technique.${tag}` in da));
  assert.deepEqual(missing, []);
});
