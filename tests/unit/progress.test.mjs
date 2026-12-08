// Saved progress (PRD F20, F21, F23) as pure logic: the clock, a saved game,
// the store, the export file and the reminder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createGame, input, fillCandidates, undo, redo, recordHint, erase } from "../../js/board-model.js";
import {
  createClock,
  startClock,
  stopClock,
  readClock,
  encodeGame,
  decodeGame,
  checkGame,
  createStore,
  parseBackup,
  needsReminder,
  exportFileName,
  resultOf,
  isStarted,
} from "../../js/progress.js";
import { writeServiceWorker, cacheList } from "../../scripts/post-render.mjs";

const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));
const p = bank[0];
const empties = [...p.givens].flatMap((c, i) => (c === "0" ? [i] : []));

const memory = () => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    key: (n) => [...m.keys()][n] ?? null,
    get length() {
      return m.size;
    },
    m,
  };
};

test("the clock only counts while it runs", () => {
  const c = createClock(1000);
  assert.equal(readClock(c, 50), 1000);
  startClock(c, 100);
  assert.equal(readClock(c, 400), 1300);
  stopClock(c, 600);
  assert.equal(readClock(c, 10_000), 1500);
  startClock(c, 10_000);
  startClock(c, 20_000); // starting twice keeps the first start
  assert.equal(readClock(c, 10_100), 1600);
});

test("F23: notation level and hint levels are recorded in the game", () => {
  const g = createGame(p);
  assert.equal(g.notation, 0);
  input(g, empties[0], 3, "snyder");
  assert.equal(g.notation, 1);
  input(g, empties[0], 3, "snyder"); // erased again: the level stays
  assert.equal(g.notation, 1);
  input(g, empties[1], 5, "candidates");
  assert.equal(g.notation, 2);
  const g2 = createGame(p);
  fillCandidates(g2);
  assert.equal(g2.notation, 2);
  recordHint(g, 1);
  recordHint(g, 2);
  recordHint(g, 3);
  recordHint(g, 1);
  assert.deepEqual(g.hints, [3, 1]);
});

test("F20: a game round-trips through JSON with its undo history", () => {
  const g = createGame(p);
  input(g, empties[0], Number(p.solution[empties[0]]), "pen");
  input(g, empties[1], 4, "snyder");
  fillCandidates(g);
  erase(g, empties[2]);
  undo(g);
  recordHint(g, 2);
  const data = JSON.parse(JSON.stringify(encodeGame(g, p.givens, { mode: "snyder", elapsed: 12_345.6, hintLevel: 2 })));
  const back = decodeGame(data, p);
  assert.equal(back.mode, "snyder");
  assert.equal(back.elapsed, 12_346);
  assert.equal(back.hintLevel, 2);
  assert.deepEqual(back.game.cells, g.cells);
  assert.deepEqual(back.game.history, g.history);
  assert.deepEqual(back.game.future, g.future);
  assert.deepEqual(back.game.hints, [2]);
  assert.equal(back.game.notation, 2);
  // Undo and redo still work on the restored game.
  assert.ok(redo(back.game));
  assert.ok(undo(back.game) && undo(back.game) && undo(back.game) && undo(back.game));
  assert.deepEqual(back.game.cells, createGame(p).cells);
});

test("F20: a saved game that does not fit is refused", () => {
  const good = encodeGame(createGame(p), p.givens);
  const bad = (patch) => assert.throws(() => checkGame({ ...good, ...patch }));
  bad({ givens: "123" });
  bad({ values: "9" + good.values.slice(1).replace(/./, "0") });
  bad({ values: p.givens.replace(/[1-9]/, (d) => String((Number(d) % 9) + 1)) }); // a given changed
  bad({ snyder: [1, 2, 3] });
  bad({ candidates: good.candidates.map(() => 600) });
  const given = [...p.givens].findIndex((c) => c !== "0");
  bad({ history: [[[given, Number(p.givens[given]), 0, 0, 1, 0, 0]]] }); // history may not touch a given
  bad({ history: [[[81, 0, 0, 0, 1, 0, 0]]] });
  bad({ mode: "ink" });
  bad({ hints: [5] });
  bad({ notation: 3 });
  bad({ elapsed_ms: -1 });
  assert.throws(() => decodeGame(good, bank[1]), /another puzzle/);
});

test("F20: the store saves games, the current puzzle and results, and survives broken storage", () => {
  const s = memory();
  const store = createStore(s);
  store.setCurrent("p0002");
  store.saveGame("p0002", { x: 1 });
  store.addResult("p0002", { solved_at: "2026-11-30T10:00:00.000Z", time_ms: 1, hints: [], notation: 0 });
  const again = createStore(s);
  assert.equal(again.current(), "p0002");
  assert.deepEqual(again.game("p0002"), { x: 1 });
  assert.ok(again.isSolved("p0002"));
  assert.ok(!again.isSolved("p0001"));
  assert.deepEqual([...s.m.keys()].sort(), ["sudoku-ladder.current", "sudoku-ladder.game.p0002", "sudoku-ladder.results"]);

  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("full"); }, get length() { throw new Error("x"); } };
  const mem = createStore(broken);
  mem.setCurrent("p0003");
  mem.addResult("p0003", { solved_at: "2026-11-30T10:00:00.000Z", time_ms: 1, hints: [], notation: 0 });
  assert.equal(mem.current(), "p0003"); // kept in memory for the visit
  assert.ok(mem.isSolved("p0003"));
  assert.doesNotThrow(() => mem.exportData(0));
});

test("F5: solved date and in-progress status for the picker", () => {
  const store = createStore(memory());
  assert.equal(store.solvedAt("p0001"), null);
  store.addResult("p0001", { solved_at: "2026-11-30T10:00:00.000Z", time_ms: 1, hints: [], notation: 0 });
  store.addResult("p0001", { solved_at: "2026-12-02T09:00:00.000Z", time_ms: 1, hints: [], notation: 0 });
  assert.equal(store.solvedAt("p0001"), "2026-12-02T09:00:00.000Z", "the latest solve");

  // Opening a puzzle saves an untouched game: not in progress yet.
  const fresh = encodeGame(createGame(p), p.givens);
  assert.equal(isStarted(fresh), false);
  store.saveGame(p.id, fresh);
  assert.equal(store.isPlaying(p.id), false);

  const g = createGame(p);
  input(g, empties[0], Number(p.solution[empties[0]]), "pen");
  store.saveGame(p.id, encodeGame(g, p.givens));
  assert.equal(store.isPlaying(p.id), true, "one digit written");

  const notes = createGame(p);
  input(notes, empties[0], 4, "snyder");
  assert.equal(isStarted(encodeGame(notes, p.givens)), true, "a note counts too");

  const done = { ...encodeGame(g, p.givens), values: p.solution };
  assert.equal(isStarted(done), false, "a full board is not in progress");
  assert.equal(isStarted(null), false);
  assert.equal(isStarted({ x: 1 }), false);
});

test("F21: export, parse and replace give back the same data", () => {
  const s = memory();
  s.setItem("sudoku-ladder.settings.handwriting", "true");
  s.setItem("unrelated", "keep");
  const store = createStore(s);
  const g = createGame(p);
  input(g, empties[0], 1, "pen");
  store.saveGame(p.id, encodeGame(g, p.givens));
  store.addResult("p0005", resultOf(createGame(bank[4]), 5000, "2026-11-29T10:00:00.000Z"));
  store.setCurrent(p.id);
  const data = store.exportData(Date.parse("2026-11-30T12:00:00Z"));
  assert.equal(data.schema_version, 1);
  assert.deepEqual(data.settings, { handwriting: true });

  const parsed = parseBackup(JSON.stringify(data));
  assert.ok(parsed.ok);
  assert.deepEqual(parsed.summary, { exportedAt: "2026-11-30T12:00:00.000Z", games: 1, solved: 1, settings: 1 });

  const other = memory();
  other.setItem("sudoku-ladder.game.p0009", "{}");
  other.setItem("unrelated", "keep");
  const target = createStore(other);
  target.replaceWith(parsed.data);
  assert.equal(other.getItem("sudoku-ladder.game.p0009"), null);
  assert.equal(other.getItem("unrelated"), "keep");
  const after = createStore(other).exportData(Date.parse("2026-11-30T12:00:00Z"));
  assert.deepEqual(after, data);
  assert.equal(createStore(other).lastExport(), "2026-11-30T12:00:00.000Z");
});

test("F21: files with an unknown or invalid format are refused", () => {
  const ok = createStore(memory()).exportData(0);
  const bad = (x) => assert.equal(parseBackup(typeof x === "string" ? x : JSON.stringify(x)).ok, false);
  bad("not json");
  bad("[]");
  bad(null);
  bad({ ...ok, schema_version: 2 });
  bad({ ...ok, schema_version: undefined });
  bad({ ...ok, app: "other" });
  bad({ ...ok, exported_at: "yesterday" });
  bad({ ...ok, settings: { colour: true } });
  bad({ ...ok, settings: { handwriting: "yes" } });
  bad({ ...ok, games: { p0001: { givens: p.givens } } });
  bad({ ...ok, games: { "../x": encodeGame(createGame(p), p.givens) } });
  bad({ ...ok, results: { p0001: [{ solved_at: "x", time_ms: 1, hints: [], notation: 0 }] } });
  bad({ ...ok, results: { p0001: [{ solved_at: "2026-11-30T10:00:00Z", time_ms: 1, hints: [9], notation: 0 }] } });
  assert.ok(parseBackup(JSON.stringify(ok)).ok);
});

test("F21: the reminder needs a solve since the last export, and an export over 14 days old or none", () => {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.parse("2026-11-30T12:00:00Z");
  const iso = (daysAgo) => new Date(now - daysAgo * day).toISOString();
  const solvedAt = (daysAgo) => ({ p0001: [{ solved_at: iso(daysAgo) }] });
  assert.equal(needsReminder({}, null, now), false);
  assert.equal(needsReminder(solvedAt(0), null, now), true);
  assert.equal(needsReminder(solvedAt(1), iso(15), now), true);
  assert.equal(needsReminder(solvedAt(16), iso(15), now), false);
  assert.equal(needsReminder(solvedAt(1), iso(14), now), false);
  assert.equal(needsReminder(solvedAt(1), iso(3), now), false);
});

test("F21: the export file is named after the local date", () => {
  assert.equal(exportFileName(new Date(2026, 0, 5, 9).getTime()), "sudoku-ladder-2026-01-05.json");
});

test("N1: post-render writes the version and file list into sw.js", () => {
  const dir = mkdtempSync(join(tmpdir(), "sl-sw-"));
  try {
    mkdirSync(join(dir, "js"));
    writeFileSync(join(dir, "index.html"), "<p>a</p>");
    writeFileSync(join(dir, "js", "app.js"), "1");
    writeFileSync(join(dir, "sw.js"), readFileSync("sw.js"));
    // The library's books are fetched on "Hent", not cached up front; the catalog is.
    mkdirSync(join(dir, "data", "library"), { recursive: true });
    writeFileSync(join(dir, "data", "library", "expert.json"), "[]");
    writeFileSync(join(dir, "data", "library.json"), "[]");
    assert.deepEqual(cacheList(dir), ["data/library.json", "index.html", "js/app.js"]);
    const first = writeServiceWorker(dir);
    const src = readFileSync(join(dir, "sw.js"), "utf8");
    assert.ok(src.includes(`const VERSION = "${first.version}"`));
    assert.ok(src.includes('const FILES = ["data/library.json","index.html","js/app.js"]'));
    assert.throws(() => writeServiceWorker(dir), /placeholders/);
    // Any change to a file gives a new version.
    writeFileSync(join(dir, "js", "app.js"), "2");
    writeFileSync(join(dir, "sw.js"), readFileSync("sw.js"));
    assert.notEqual(writeServiceWorker(dir).version, first.version);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
