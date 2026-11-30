// Saved display settings (F20): round trip, defaults and broken storage.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSetting, saveSetting } from "../../js/settings.js";

const memory = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
};

test("a saved setting is read back", () => {
  const s = memory();
  saveSetting(s, "handwriting", true);
  assert.equal(loadSetting(s, "handwriting", false), true);
  assert.deepEqual([...s.m.keys()], ["sudoku-ladder.settings.handwriting"]);
});

test("a missing setting gives the default", () => {
  assert.equal(loadSetting(memory(), "handwriting", false), false);
  assert.equal(loadSetting(null, "handwriting", false), false);
});

test("broken storage or bad data never throws", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("full"); } };
  assert.equal(loadSetting(broken, "handwriting", false), false);
  assert.doesNotThrow(() => saveSetting(broken, "handwriting", true));
  const s = memory();
  s.setItem("sudoku-ladder.settings.handwriting", "{not json");
  assert.equal(loadSetting(s, "handwriting", false), false);
});
