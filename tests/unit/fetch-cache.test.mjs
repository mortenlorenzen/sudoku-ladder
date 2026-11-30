// After a release the browser must not pair new code with a cached language
// file or bank (owner saw the raw key "board.settings.handwriting" after #12).
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMessages } from "../../js/i18n.js";
import { loadBank } from "../../js/bank.js";

async function captureFetch(run) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return { ok: true, json: async () => ({}) };
  };
  try {
    await run();
  } finally {
    globalThis.fetch = original;
  }
  return calls;
}

test("the language file and the bank are revalidated with the server", async () => {
  const calls = await captureFetch(async () => {
    await loadMessages("da", "https://example.test/sudoku-ladder/");
    await loadBank("https://example.test/sudoku-ladder/");
  });
  assert.deepEqual(
    calls.map((c) => [c.url, c.init?.cache]),
    [
      ["https://example.test/sudoku-ladder/i18n/da.json", "no-cache"],
      ["https://example.test/sudoku-ladder/data/puzzles.json", "no-cache"],
    ],
  );
});
