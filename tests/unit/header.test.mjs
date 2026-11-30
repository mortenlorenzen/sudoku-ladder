// Front page header (owner's wish after step 7): theme switch, the logo drawn
// from the app icon, and the random animal on a solved puzzle.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveTheme, THEMES } from "../../js/theme.js";
import { ANIMALS, pickAnimal } from "../../js/celebrate.js";
import { iconSvg } from "../../scripts/make-icons.mjs";

const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));

test("the theme is the saved choice, else the system's", () => {
  assert.deepEqual(THEMES, ["light", "dark"]);
  assert.equal(resolveTheme(null, false), "light");
  assert.equal(resolveTheme(null, true), "dark");
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("purple", true), "dark");
});

test("head.html applies the saved theme under the same key as js/settings.js", () => {
  const head = readFileSync("head.html", "utf8");
  assert.match(head, /localStorage\.getItem\("sudoku-ladder\.settings\.theme"\)/);
  assert.match(head, /dataset\.theme/);
});

test("every animal has an emoji and a cheer in i18n/da.json", () => {
  assert.ok(ANIMALS.length >= 10);
  assert.equal(new Set(ANIMALS).size, ANIMALS.length);
  for (const a of ANIMALS) {
    assert.ok(da[`celebrate.${a}.emoji`], `emoji for ${a}`);
    assert.ok(da[`celebrate.${a}.text`], `text for ${a}`);
  }
});

test("a random animal is never the same as the last one", () => {
  for (const r of [0, 0.5, 0.999999]) {
    for (const last of ANIMALS) assert.notEqual(pickAnimal(() => r, last), last);
  }
  assert.equal(pickAnimal(() => 0, null), ANIMALS[0]);
  assert.equal(pickAnimal(() => 0.999999, null), ANIMALS.at(-1));
  assert.equal(pickAnimal(() => 1, null), ANIMALS.at(-1));
});

test("random picks reach every animal", () => {
  let seed = 1;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const seen = new Set();
  let last = null;
  for (let k = 0; k < 2000; k++) seen.add((last = pickAnimal(random, last)));
  assert.equal(seen.size, ANIMALS.length);
});

test("icons/logo.svg is the committed output of make-icons.mjs", () => {
  assert.equal(readFileSync("icons/logo.svg", "utf8"), iconSvg());
});
