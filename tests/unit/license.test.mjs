// N9: the project is open source under the MIT license.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("LICENSE is the MIT license", () => {
  const text = readFileSync("LICENSE", "utf8");
  assert.match(text, /^MIT License/);
  assert.match(text, /Permission is hereby granted, free of charge/);
});

test("package.json declares the MIT license", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(pkg.license, "MIT");
});
