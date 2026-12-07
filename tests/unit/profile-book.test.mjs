// The profile book "Find din profil" (specs/2026-12-07-profilbog): a few
// puzzles per player profile of docs/book chapter 10, each meeting its
// profile's recipe. Like the bank test, every puzzle is rated again.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rate, countSolutions } from "../../js/sudoku.js";
import { PROFILES, feelMetrics, isSymmetric, openSingles, rungOf } from "../../scripts/feel.mjs";
import { idOf, carveProfile } from "../../scripts/generate-profile-book.mjs";
import { formatBank, prng, randomSolution } from "../../scripts/generate-puzzles.mjs";

const FILE = "data/books/profiles.json";
const text = readFileSync(FILE, "utf8");
const book = JSON.parse(text);
const index = JSON.parse(readFileSync("data/books.json", "utf8"));
const KEYS = ["id", "givens", "solution", "phase", "phase_breaks", "techniques", "steps", "profile"];

test("the profile book is listed with the six profiles of chapter 10, in order", () => {
  const entry = index.find((b) => b.id === "profiles");
  assert.equal(entry.file, FILE);
  assert.deepEqual(entry.profiles, PROFILES.map((p) => p.id));
  assert.deepEqual(entry.profiles, ["newcomer", "relaxer", "improver", "speed", "expert", "aesthete"]);
});

test("few puzzles per profile: 4 each, 8 for the improver's ladder; ids f01 upwards", () => {
  const counts = Object.fromEntries(PROFILES.map((p) => [p.id, book.filter((x) => x.profile === p.id).length]));
  assert.deepEqual(counts, { newcomer: 4, relaxer: 4, improver: 8, speed: 4, expert: 4, aesthete: 4 });
  assert.deepEqual(
    book.map((p) => p.id),
    book.map((_, i) => idOf(i + 1)),
  );
  // Grouped by profile in the book's order.
  const order = PROFILES.map((p) => p.id);
  const ranks = book.map((p) => order.indexOf(p.profile));
  assert.deepEqual(ranks, [...ranks].sort((a, b) => a - b));
  assert.equal(text, formatBank(book));
});

test("every entry has the data model's fields plus its profile", () => {
  for (const p of book) assert.deepEqual(Object.keys(p), KEYS, p.id);
});

test("bank test: every puzzle has one solution and agrees with the solver", () => {
  for (const p of book) {
    assert.equal(countSolutions(p.givens), 1, p.id);
    const r = rate(p.givens);
    assert.deepEqual(
      { solution: r.solution, phase: r.phase, phase_breaks: r.phase_breaks, techniques: r.techniques, steps: r.steps },
      { solution: p.solution, phase: p.phase, phase_breaks: p.phase_breaks, techniques: p.techniques, steps: p.steps },
      p.id,
    );
  }
});

test("every puzzle meets its profile's recipe; the improver climbs one rung per puzzle", () => {
  for (const profile of PROFILES) {
    const rungs = book.filter((p) => p.profile === profile.id).map((p) => rungOf(profile.id, p.givens));
    assert.ok(rungs.every((r) => r >= 0), `${profile.id}: ${rungs}`);
    const want = profile.rungs.flatMap((rung, i) => Array(rung.count).fill(i));
    assert.deepEqual(rungs, want, profile.id);
  }
});

test("the profiles differ as chapter 10 says", () => {
  const m = Object.fromEntries(book.map((p) => [p.id, feelMetrics(p.givens)]));
  const of = (id) => book.filter((p) => p.profile === id).map((p) => ({ ...p, m: m[p.id] }));
  // Newcomer: phase 1, only Hidden Singles, the widest of all.
  for (const p of of("newcomer")) assert.ok(p.phase === 1 && p.techniques.join() === "hidden-single" && p.m.meanOpen >= 9, p.id);
  // Expert: phase 3 with many breakthroughs and at least six techniques.
  for (const p of of("expert")) assert.ok(p.phase === 3 && p.phase_breaks >= 5 && p.techniques.length >= 6, p.id);
  // Aesthete: the only symmetric puzzles, with the hard step in the middle.
  for (const p of book) assert.equal(isSymmetric(p.givens), p.profile === "aesthete", p.id);
  for (const p of of("aesthete")) assert.ok(p.m.firstBreak >= 0.4 && p.m.firstBreak <= 0.7, p.id);
  // Every puzzle past phase 1 has an on-ramp of at least 3 open singles.
  for (const p of book) if (p.phase > 1) assert.ok(m[p.id].opening >= 3, p.id);
});

test("feel metrics: open singles, symmetry and the metrics of the PRD example", () => {
  const example = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
  const m = feelMetrics(example);
  assert.equal(m.phase, 1);
  assert.equal(m.givens, 30);
  assert.equal(m.firstBreak, null);
  assert.equal(m.peak, 1);
  assert.equal(m.opening, openSingles([...example].map(Number)));
  assert.ok(m.opening >= 10 && m.meanOpen > 9, JSON.stringify(m));
  assert.equal(isSymmetric("1" + "0".repeat(79) + "2"), true);
  assert.equal(isSymmetric("1" + "0".repeat(80)), false);
});

test("symmetric digging keeps mirrored cells together and the phase ceiling", () => {
  const rand = prng(7);
  const givens = carveProfile(randomSolution(rand), rand, { phase: 2, clues: [0, 0], symmetric: true });
  assert.ok(isSymmetric(givens));
  assert.equal(countSolutions(givens), 1);
  assert.ok(rate(givens).phase <= 2);
});
