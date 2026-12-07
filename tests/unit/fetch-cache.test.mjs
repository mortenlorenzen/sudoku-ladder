// After a release the browser must not pair new code with a cached language
// file or bank (owner saw the raw key "board.settings.handwriting" after #12).
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMessages } from "../../js/i18n.js";
import { loadBooks } from "../../js/books.js";

async function captureFetch(run) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const books = [{ id: "ladder", file: "data/puzzles.json" }];
    return { ok: true, json: async () => (String(url).endsWith("books.json") ? books : [{ id: "p0001" }]) };
  };
  try {
    await run();
  } finally {
    globalThis.fetch = original;
  }
  return calls;
}

test("the language file, the list of books and each book are revalidated with the server", async () => {
  const calls = await captureFetch(async () => {
    await loadMessages("da", "https://example.test/sudoku-ladder/");
    await loadBooks("https://example.test/sudoku-ladder/");
  });
  assert.deepEqual(
    calls.map((c) => [c.url, c.init?.cache]),
    [
      ["https://example.test/sudoku-ladder/i18n/da.json", "no-cache"],
      ["https://example.test/sudoku-ladder/data/books.json", "no-cache"],
      ["https://example.test/sudoku-ladder/data/puzzles.json", "no-cache"],
    ],
  );
});
