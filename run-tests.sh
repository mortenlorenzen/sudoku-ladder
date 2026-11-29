#!/usr/bin/env bash
# Runs all tests for Sudoku Ladder (PRD 6.1, "Tests").
#   Part 1: node --test (pure logic, no browser).
#   Part 2: quarto render + Playwright (WebKit) against _site.
# Set SKIP_BROWSER_TESTS=1 to skip part 2.
set -euo pipefail
cd "$(dirname "$0")"

fail() { echo "run-tests.sh: $*" >&2; exit 1; }

command -v node >/dev/null || fail "Node.js is not installed. Install Node 22 or newer."
if [ ! -d node_modules ]; then
  echo "==> Installing npm dev dependencies"
  if [ -f package-lock.json ]; then npm ci; else npm install; fi
fi

echo "==> Part 1: node --test"
node --test "tests/unit/**/*.test.mjs"

if [ "${SKIP_BROWSER_TESTS:-0}" = "1" ]; then
  echo "==> Part 2 skipped (SKIP_BROWSER_TESTS=1). CI runs the browser tests."
  exit 0
fi

echo "==> Part 2: browser tests"
command -v quarto >/dev/null || fail "Quarto is not installed, so _site cannot be rendered. Install Quarto 1.11.9, or run with SKIP_BROWSER_TESTS=1."

# Fail with a clear message if Playwright's WebKit is missing.
if ! node -e '
  const { webkit } = require("@playwright/test");
  const fs = require("fs");
  process.exit(fs.existsSync(webkit.executablePath()) ? 0 : 1);
' 2>/dev/null; then
  fail "Playwright WebKit is not installed. Run: npx playwright install --with-deps webkit (or set SKIP_BROWSER_TESTS=1)."
fi

echo "==> quarto render"
quarto render

echo "==> playwright test"
npx playwright test
