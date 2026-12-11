// Puzzle books: data/books.json lists the books, each with its own file of
// puzzles in the bank's data model (PRD 6.3), optionally with a `profile` per
// puzzle. Pure logic apart from fetch, so it can be tested with node --test.
//
// data/books.json:
//   [{ "id": "profiles", "file": "data/books/profiles.json",
//      "title": { "da": "…" }, "description": { "da": "… {n} …" },
//      "profiles": ["newcomer", …] },          // optional, in the book's order
//    { "id": "ladder", "file": "data/puzzles.json", "shelf": "library",
//      "short": { "da": "…" }, … }]             // shipped, but listed in the library
// The first book opens on a first visit. A book with "shelf": "library" ships
// with the app (so it works offline) but stands in the library, not on
// "Mine bøger", until the player opens it or has played in it.

/** Fetches the list of books and every book's puzzles, relative to the page. */
export async function loadBooks(base = document.baseURI) {
  const get = async (path) => {
    const res = await fetch(new URL(path, base), { cache: "no-cache" });
    if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
    return res.json();
  };
  const index = await get("data/books.json");
  const puzzles = await Promise.all(index.map((b) => get(b.file)));
  return checkBooks(index.map((b, i) => ({ ...b, puzzles: puzzles[i] })));
}

/**
 * Throws unless the books can share one store of progress: book ids and
 * puzzle ids are unique across all books (saved games are keyed by puzzle id),
 * and every profile a puzzle names is one of its book's profiles.
 */
export function checkBooks(books) {
  if (!Array.isArray(books) || books.length === 0) throw new Error("no books");
  const bookIds = new Set();
  const puzzleIds = new Set();
  for (const book of books) {
    if (!/^[\w-]{1,40}$/.test(book.id ?? "") || bookIds.has(book.id)) throw new Error(`book id ${book.id}`);
    bookIds.add(book.id);
    if (!Array.isArray(book.puzzles) || book.puzzles.length === 0) throw new Error(`book ${book.id} has no puzzles`);
    const profiles = book.profiles ?? [];
    for (const p of book.puzzles) {
      if (puzzleIds.has(p.id)) throw new Error(`puzzle id ${p.id} is in two books`);
      puzzleIds.add(p.id);
      if (p.profile !== undefined && !profiles.includes(p.profile)) throw new Error(`${p.id}: unknown profile ${p.profile}`);
    }
  }
  return books;
}

/** A book's title or description in the page's language, else Danish, else the first one given. */
export function bookText(book, field, lang = "da") {
  const text = book[field];
  if (typeof text === "string") return text;
  if (!text) return "";
  return text[lang] ?? text.da ?? Object.values(text)[0] ?? "";
}

/** The book that holds a puzzle id, or undefined. */
export const bookOf = (books, id) => books.find((b) => b.puzzles.some((p) => p.id === id));

/** The phases a book's puzzles are in, e.g. [1, 2], in order. */
export const bookPhases = (puzzles) => [...new Set(puzzles.map((p) => p.phase))].sort((a, b) => a - b);

/** "1" for one phase, "1–3" for a span. */
export function phaseSpan(phases) {
  if (!phases?.length) return "";
  const lo = Math.min(...phases);
  const hi = Math.max(...phases);
  return lo === hi ? String(lo) : `${lo}–${hi}`;
}

/**
 * A book's progress: how many puzzles are solved and its status, "new" (not
 * started), "playing" (a puzzle solved or in progress) or "solved" (all of them).
 */
export function bookProgress(puzzles, { isSolved = () => false, isPlaying = () => false } = {}) {
  const solved = puzzles.filter((p) => isSolved(p.id)).length;
  const n = puzzles.length;
  const status = n > 0 && solved === n ? "solved" : solved > 0 || puzzles.some((p) => isPlaying(p.id)) ? "playing" : "new";
  return { solved, n, status };
}
