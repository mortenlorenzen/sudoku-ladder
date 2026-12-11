// More than one puzzle book (specs/2026-12-07-flere-boeger): the list of
// books, the check that lets them share one store of progress, and the
// profile filter and order of a book with player profiles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkBooks, bookText, bookOf, bookPhases, phaseSpan, bookProgress } from "../../js/books.js";
import { filterPuzzles, sortPuzzles, bankProfiles, pickerList } from "../../js/bank.js";

const index = JSON.parse(readFileSync("data/books.json", "utf8"));
const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));
const books = index.map((b) => ({ ...b, puzzles: JSON.parse(readFileSync(b.file, "utf8")) }));

const P = (id, profile, phase = 1, phase_breaks = 0) => ({ id, profile, phase, phase_breaks, techniques: ["hidden-single"] });

test("data/books.json opens on 'Find din profil'; the bank is the practice book in the library", () => {
  assert.equal(index[0].id, "profiles");
  const ladder = index.find((b) => b.id === "ladder");
  assert.equal(ladder.file, "data/puzzles.json");
  assert.equal(ladder.shelf, "library");
  assert.equal(bookText(ladder, "title"), "Øvebogen");
  assert.ok(bookText(ladder, "short").length <= 30);
  // Only books that belong in the library say so.
  for (const b of index) assert.ok(b.shelf === undefined || b.shelf === "library", b.id);
});

test("every book has a file, a Danish title and description, and known profiles", () => {
  for (const b of index) {
    assert.match(b.file, /^data\/[\w/-]+\.json$/, b.id);
    assert.ok(bookText(b, "title", "da").length > 0, b.id);
    assert.ok(bookText(b, "description", "da").length > 0, b.id);
    for (const p of b.profiles ?? []) {
      assert.ok(`profile.${p}.name` in da, `profile.${p}.name`);
      assert.ok(`profile.${p}.short` in da, `profile.${p}.short`);
    }
  }
});

test("the real books pass the check: ids unique across books, profiles known", () => {
  assert.doesNotThrow(() => checkBooks(books));
});

test("checkBooks refuses a puzzle id in two books, an unknown profile and a book without puzzles", () => {
  const a = { id: "a", puzzles: [P("x1")] };
  assert.throws(() => checkBooks([a, { id: "b", puzzles: [P("x1")] }]), /two books/);
  assert.throws(() => checkBooks([a, { id: "a", puzzles: [P("x2")] }]), /book id/);
  assert.throws(() => checkBooks([{ id: "b", profiles: ["relaxer"], puzzles: [P("x2", "expert")] }]), /unknown profile/);
  assert.throws(() => checkBooks([{ id: "b", puzzles: [] }]), /no puzzles/);
  assert.throws(() => checkBooks([]), /no books/);
});

test("bookText picks the page's language, then Danish, and accepts a plain string", () => {
  const b = { title: { da: "Bog", en: "Book" }, description: "Tekst" };
  assert.equal(bookText(b, "title", "en"), "Book");
  assert.equal(bookText(b, "title", "de"), "Bog");
  assert.equal(bookText(b, "description", "en"), "Tekst");
  assert.equal(bookText(b, "missing"), "");
});

test("bookOf finds the book that holds a puzzle", () => {
  const two = [{ id: "a", puzzles: [P("x1")] }, { id: "b", puzzles: [P("y1")] }];
  assert.equal(bookOf(two, "y1").id, "b");
  assert.equal(bookOf(two, "z"), undefined);
});

test("a book with profiles filters by profile and keeps the book's order of profiles", () => {
  const order = ["newcomer", "improver", "expert"];
  const bank = [P("f04", "expert", 3, 6), P("f01", "newcomer"), P("f03", "improver", 2, 1), P("f02", "improver", 1)];
  assert.deepEqual(bankProfiles(bank, [...order, "aesthete"]), order);
  assert.deepEqual(
    sortPuzzles(bank, order).map((p) => p.id),
    ["f01", "f02", "f03", "f04"],
  );
  assert.deepEqual(
    filterPuzzles(bank, { profiles: ["improver", "expert"] }).map((p) => p.id),
    ["f04", "f03", "f02"],
  );
  assert.deepEqual(
    pickerList(bank, { profiles: ["improver"], phases: [2] }, order).map((p) => p.id),
    ["f03"],
  );
  // Without profiles the order is still phase, then breakthroughs.
  assert.deepEqual(
    sortPuzzles(bank).map((p) => p.id),
    ["f01", "f02", "f03", "f04"],
  );
});

test("a book's phases are shown as one phase or a span", () => {
  assert.deepEqual(bookPhases([{ phase: 3 }, { phase: 1 }, { phase: 3 }]), [1, 3]);
  assert.equal(phaseSpan([2]), "2");
  assert.equal(phaseSpan([1, 2, 3]), "1–3");
  assert.equal(phaseSpan([]), "");
});

test("a book is not started, in progress or solved", () => {
  const puzzles = [{ id: "a" }, { id: "b" }];
  assert.deepEqual(bookProgress(puzzles), { solved: 0, n: 2, status: "new" });
  assert.deepEqual(bookProgress(puzzles, { isPlaying: (id) => id === "b" }), { solved: 0, n: 2, status: "playing" });
  assert.deepEqual(bookProgress(puzzles, { isSolved: (id) => id === "a" }), { solved: 1, n: 2, status: "playing" });
  assert.deepEqual(bookProgress(puzzles, { isSolved: () => true }), { solved: 2, n: 2, status: "solved" });
});
