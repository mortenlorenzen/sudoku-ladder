// N10: all UI text lives in i18n/da.json; every key the code uses must exist.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pickLanguage, translate, DEFAULT_LANGUAGE } from "../../js/i18n.js";

const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));

// Source files that may reference text keys: js/**/*.js and *.qmd at the root.
function sourceFiles() {
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(m?js)$/.test(e.name)) files.push(p);
    }
  };
  walk("js");
  for (const f of readdirSync(".")) if (f.endsWith(".qmd")) files.push(f);
  return files;
}

// Keys appear as data-i18n="key" in markup or t("key") / translate(m, "key") in JS.
export function usedKeys(text) {
  const keys = new Set();
  const patterns = [
    /data-i18n(?:-[a-z]+)?=["']([^"']+)["']/g,
    /\bt\(\s*["']([^"']+)["']/g,
    /\btranslate\(\s*[^,]+,\s*["']([^"']+)["']/g,
  ];
  for (const re of patterns) for (const m of text.matchAll(re)) keys.add(m[1]);
  return keys;
}

test("i18n/da.json is a flat object of non-empty strings", () => {
  assert.equal(typeof da, "object");
  for (const [key, value] of Object.entries(da)) {
    assert.equal(typeof value, "string", key);
    assert.ok(value.trim().length > 0, `empty text for ${key}`);
  }
});

test("every text key used in the code exists in i18n/da.json", () => {
  const all = new Set();
  for (const f of sourceFiles()) for (const k of usedKeys(readFileSync(f, "utf8"))) all.add(k);
  assert.ok(all.size > 0, "expected the code to use at least one text key");
  const missing = [...all].filter((k) => !(k in da));
  assert.deepEqual(missing, []);
});

test("the key scanner finds keys in markup and code", () => {
  const keys = usedKeys(`<p data-i18n="a.b"></p> t("c.d") translate(messages, 'e.f')`);
  assert.deepEqual([...keys].sort(), ["a.b", "c.d", "e.f"]);
});

test("language is chosen from the browser settings, Danish by default", () => {
  assert.equal(DEFAULT_LANGUAGE, "da");
  assert.equal(pickLanguage([]), "da");
  assert.equal(pickLanguage(["en-US", "en"]), "da");
  assert.equal(pickLanguage(["da-DK"]), "da");
  assert.equal(pickLanguage(["de-DE", "en"], ["da", "en"]), "en");
});

test("a missing key is shown as the key itself", () => {
  assert.equal(translate({ x: "X" }, "x"), "X");
  assert.equal(translate({}, "nope"), "nope");
});
