// The library (specs/2026-12-08-bibliotek): the catalog, one book of 30
// puzzles per player profile, the store of fetched books, ?bog= links and the
// anonymous counting. Like the bank test, every puzzle is rated again.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rate, countSolutions } from "../../js/sudoku.js";
import { checkBooks, bookPhases } from "../../js/books.js";
import {
  checkCatalog,
  createLibraryStore,
  createShelfStore,
  storedBooks,
  fetchLibraryBook,
  bookParam,
  shareLink,
  withoutBookParam,
} from "../../js/library.js";
import { GOATCOUNTER, SITE_HOST, createCounter, countUrl, eventPath, optedOut } from "../../js/count.js";
import { PROFILES, isSymmetric, rungOf } from "../../scripts/feel.mjs";
import { LIBRARY, BOOK_SIZE, fileOf, libraryIdOf, bookIdOf } from "../../scripts/generate-library.mjs";
import { formatBank } from "../../scripts/generate-puzzles.mjs";

const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const catalog = read("data/library.json");
const messages = read("i18n/da.json");
const builtIn = read("data/books.json").map((b) => ({ ...b, puzzles: read(b.file) }));
const books = catalog.map((e) => ({ ...e, puzzles: read(e.file) }));
const KEYS = ["id", "givens", "solution", "phase", "phase_breaks", "techniques", "steps", "profile"];

test("the catalog has two books per profile of chapter 10, in order, each with 30 puzzles", () => {
  checkCatalog(catalog);
  assert.deepEqual(
    catalog.map((e) => e.id),
    [...PROFILES.map((p) => p.id), ...PROFILES.map((p) => `${p.id}-2`)],
  );
  assert.deepEqual(catalog.map((e) => e.id), LIBRARY.map(bookIdOf));
  for (const e of catalog) {
    const profile = e.id.replace(/-2$/, "");
    assert.equal(e.file, fileOf(e.id));
    assert.equal(e.count, BOOK_SIZE);
    assert.deepEqual(e.profiles, [profile]);
    for (const field of ["title", "short", "description"]) {
      assert.ok(e[field].da && e[field].en, `${e.id} ${field}`);
    }
    assert.match(e.description.da, /\{n\}/);
    // One name per book: the profile, numbered from the second book (owner, 2026-12-08).
    const name = messages[`profile.${profile}.name`];
    assert.equal(e.title.da, e.id.endsWith("-2") ? `${name} 2` : name, e.id);
  }
});

test("each catalog entry lists the phases its book's puzzles are in", () => {
  for (const b of books) assert.deepEqual(b.phases, bookPhases(b.puzzles), b.id);
  assert.throws(() => checkCatalog([{ ...catalog[0], phases: [4] }]), /phases/);
  assert.throws(() => checkCatalog([{ ...catalog[0], phases: "1" }]), /phases/);
});

test("library book ids and puzzle ids are unique across every book, and so are the givens", () => {
  checkBooks([...builtIn, ...books]);
  const givens = [...builtIn, ...books].flatMap((b) => b.puzzles.map((p) => p.givens));
  assert.equal(new Set(givens).size, givens.length);
});

test("each book has 30 puzzles with the data model's fields, ids with the book's prefix", () => {
  for (const spec of LIBRARY) {
    const book = books.find((b) => b.id === bookIdOf(spec));
    assert.equal(book.puzzles.length, BOOK_SIZE, book.id);
    assert.equal(spec.counts.reduce((a, b) => a + b, 0), BOOK_SIZE, book.id);
    assert.deepEqual(
      book.puzzles.map((p) => p.id),
      book.puzzles.map((_, i) => libraryIdOf(spec.prefix, i + 1)),
    );
    for (const p of book.puzzles) {
      assert.deepEqual(Object.keys(p), KEYS, p.id);
      assert.equal(p.profile, spec.profile, p.id);
    }
    assert.equal(readFileSync(fileOf(book.id), "utf8"), formatBank(book.puzzles));
  }
});

test("bank test: every library puzzle has one solution and agrees with the solver", () => {
  for (const book of books) {
    for (const p of book.puzzles) {
      assert.equal(countSolutions(p.givens), 1, p.id);
      const r = rate(p.givens);
      assert.deepEqual(
        { solution: r.solution, phase: r.phase, phase_breaks: r.phase_breaks, techniques: r.techniques, steps: r.steps },
        { solution: p.solution, phase: p.phase, phase_breaks: p.phase_breaks, techniques: p.techniques, steps: p.steps },
        p.id,
      );
    }
  }
});

test("every puzzle meets its profile's recipe, rung by rung in the book's order", () => {
  for (const spec of LIBRARY) {
    const book = books.find((b) => b.id === bookIdOf(spec));
    const rungs = book.puzzles.map((p) => rungOf(spec.profile, p.givens));
    const want = spec.counts.flatMap((n, i) => Array(n).fill(i));
    // A puzzle can meet an earlier rung too (rungOf gives the first); it must never miss.
    assert.ok(rungs.every((r) => r >= 0), `${book.id}: ${rungs}`);
    if (spec.profile === "improver") assert.deepEqual(rungs, want, book.id);
  }
  for (const b of books) for (const p of b.puzzles) assert.equal(isSymmetric(p.givens), b.profiles[0] === "aesthete", p.id);
});

test("the store keeps fetched books and never throws", () => {
  const map = new Map();
  const storage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
  const store = createLibraryStore(storage);
  assert.equal(store.has("expert"), false);
  assert.equal(store.save("expert", books[4].puzzles, "2026-12-08T10:00:00Z"), true);
  assert.equal(store.has("expert"), true);
  assert.equal(store.all().expert.fetched_at, "2026-12-08T10:00:00Z");
  assert.deepEqual(
    storedBooks(catalog, store.all(), builtIn).map((b) => b.id),
    ["expert"],
  );
  // A stored book that no longer matches the catalog is left out.
  store.save("newcomer", books[0].puzzles.slice(0, 3));
  assert.deepEqual(
    storedBooks(catalog, store.all(), builtIn).map((b) => b.id),
    ["expert"],
  );

  const broken = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("full");
    },
  };
  assert.deepEqual(createLibraryStore(broken).all(), {});
  assert.equal(createLibraryStore(broken).save("x", []), false);
  assert.deepEqual(createLibraryStore(null).all(), {});
});

test("fetching a book checks its size and ids, and is revalidated with the server", async () => {
  const original = globalThis.fetch;
  const calls = [];
  try {
    globalThis.fetch = async (url, init) => {
      calls.push([String(url), init?.cache]);
      return { ok: true, json: async () => books[1].puzzles };
    };
    const book = await fetchLibraryBook(catalog[1], { base: "https://example.test/sudoku-ladder/", others: builtIn });
    assert.equal(book.puzzles.length, 30);
    assert.deepEqual(calls, [["https://example.test/sudoku-ladder/data/library/relaxer.json", "no-cache"]]);
    // The wrong book under this entry clashes with ids it already has.
    await assert.rejects(fetchLibraryBook(catalog[1], { base: "https://example.test/", others: [...builtIn, book, { ...book, id: "copy" }] }));
    globalThis.fetch = async () => ({ ok: false, status: 404 });
    await assert.rejects(fetchLibraryBook(catalog[1], { base: "https://example.test/" }), /404/);
  } finally {
    globalThis.fetch = original;
  }
});

test("?bog= links", () => {
  assert.equal(bookParam("?bog=expert"), "expert");
  assert.equal(bookParam("?p=1&bog=improver"), "improver");
  assert.equal(bookParam(""), null);
  assert.equal(bookParam("?bog=../x"), null);
  assert.equal(
    shareLink("expert", "https://mortenlorenzen.github.io/sudoku-ladder/?x=1#top"),
    "https://mortenlorenzen.github.io/sudoku-ladder/?bog=expert",
  );
  assert.equal(withoutBookParam("https://x.test/sudoku-ladder/?bog=expert"), "https://x.test/sudoku-ladder/");
});

test("counting runs only on the published site, with a site code, unless the browser opts out", () => {
  assert.equal(GOATCOUNTER, "sudoku-ladder");
  assert.equal(SITE_HOST, "mortenlorenzen.github.io");
  const on = { host: SITE_HOST, nav: {} };
  assert.equal(createCounter({ ...on, code: "" }).on, false);
  assert.equal(createCounter({ ...on, code: "x" }).on, true);
  // Local runs and the browser tests (localhost) send nothing.
  assert.equal(createCounter({ code: "x", nav: {}, host: "localhost" }).on, false);
  assert.equal(createCounter({ code: "x", nav: {}, host: undefined }).on, false);
  assert.equal(createCounter({ ...on, code: "x", nav: { doNotTrack: "1" } }).on, false);
  assert.equal(createCounter({ ...on, code: "x", nav: { globalPrivacyControl: true } }).on, false);
  assert.equal(optedOut({}), false);

  const sent = [];
  const counter = createCounter({ ...on, code: "sudoku-ladder", send: (u) => sent.push(u) });
  assert.equal(counter.count("hentet", "expert"), true);
  assert.equal(counter.count("hentet", "expert"), false, "once per visit");
  counter.count("vist", "expert");
  counter.count("loest", "ladder");
  assert.equal(sent.length, 3);
  const url = new URL(sent[0]);
  assert.equal(url.host, "sudoku-ladder.goatcounter.com");
  assert.equal(url.pathname, "/count");
  assert.equal(url.searchParams.get("p"), "bog/hentet/expert");
  assert.equal(url.searchParams.get("e"), "true");
  assert.throws(() => eventPath("other", "x"));
  assert.match(countUrl("a", "bog/vist/x", "r"), /^https:\/\/a\.goatcounter\.com\/count\?p=bog%2Fvist%2Fx&t=bog%2Fvist%2Fx&e=true&rnd=r$/);
  // A failing send never breaks the app.
  const failing = createCounter({ ...on, code: "x", send: () => {
    throw new Error("offline");
  } });
  assert.equal(failing.count("vist", "a"), true);
});

test("the library lists books of the same profile together, in the catalog's order", async () => {
  const { libraryOrder } = await import("../../js/library-view.js");
  const books = [
    { id: "a", profiles: ["expert"] },
    { id: "b", profiles: ["newcomer"] },
    { id: "c" },
    { id: "d", profiles: ["expert"] },
    { id: "e", profiles: ["newcomer"] },
  ];
  assert.deepEqual(libraryOrder(books).map((e) => e.id), ["a", "d", "b", "e", "c"]);
});

test("every library book has a short Danish line that fits one row on a phone", () => {
  const catalog = JSON.parse(readFileSync("data/library.json", "utf8"));
  for (const e of catalog) {
    assert.ok(e.short?.da, `${e.id}: short.da`);
    assert.ok(e.short.da.length <= 30, `${e.id}: "${e.short.da}" is ${e.short.da.length} characters`);
  }
});

test("the shelf remembers which books were taken out or put back, and never throws", () => {
  const data = new Map();
  const storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
  const shelf = createShelfStore(storage);
  assert.equal(shelf.get("expert"), undefined);
  assert.equal(shelf.set("expert", false), true);
  assert.equal(shelf.get("expert"), false);
  shelf.set("expert", true);
  assert.equal(createShelfStore(storage).get("expert"), true);
  data.set("sudoku-ladder.shelf", "not json");
  assert.equal(shelf.get("expert"), undefined);
  const broken = createShelfStore({ getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("full"); } });
  assert.equal(broken.get("expert"), undefined);
  assert.equal(broken.set("expert", false), false);
});
