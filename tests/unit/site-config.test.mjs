// PRD 6.2 / 11.1: Quarto's default theme without external fonts, Danish
// language, and only app pages rendered into _site.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const yml = readFileSync("_quarto.yml", "utf8");

test("_quarto.yml uses the default theme", () => {
  assert.match(yml, /^\s*theme:\s*default\s*$/m);
});

test("_quarto.yml sets Danish as the document language", () => {
  assert.match(yml, /^lang:\s*da\s*$/m);
});

test("_quarto.yml copies js/ and i18n/ into the site", () => {
  assert.match(yml, /-\s*js\//);
  assert.match(yml, /-\s*i18n\//);
});

test("_quarto.yml loads the board stylesheet", () => {
  assert.match(yml, /^\s*css:\s*css\/board\.css\s*$/m);
});

test("_quarto.yml copies the service worker, manifest and icons, and runs post-render (N1, N2)", () => {
  assert.match(yml, /-\s*\/sw\.js/);
  assert.match(yml, /-\s*\/manifest\.webmanifest/);
  assert.match(yml, /-\s*icons\//);
  assert.match(yml, /post-render:\s*\n\s*-\s*node scripts\/post-render\.mjs/);
  assert.match(yml, /include-in-header:\s*head\.html/);
});
