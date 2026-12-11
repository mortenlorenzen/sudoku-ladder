// The library (specs/2026-12-08-bibliotek): a catalog of extra puzzle books
// that ships with the app, while each book's puzzles are fetched only when the
// player taps "Hent" (or opens a link with ?bog=<id>). A fetched book is kept
// in localStorage, so it plays offline from then on. Pure logic apart from
// fetch, so it can be tested with node --test.
//
// data/library.json:
//   [{ "id": "expert", "file": "data/library/expert.json", "count": 30,
//      "title": { "da": "…", "en": "…" }, "short": { "da": "one line for the library" },
//      "description": { "da": "… {n} …" },
//      "profiles": ["expert"] }]

import { checkBooks } from "./books.js";

const KEY = "sudoku-ladder.library";
export const BOOK_PARAM = "bog";

async function getJson(path, base) {
  const res = await fetch(new URL(path, base), { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

/** The catalog: what the library offers, without the puzzles. */
export async function loadCatalog(base = document.baseURI) {
  return checkCatalog(await getJson("data/library.json", base));
}

/** Throws unless every entry has an id, a file under data/library/ and a count. */
export function checkCatalog(catalog) {
  if (!Array.isArray(catalog)) throw new Error("catalog is not a list");
  const ids = new Set();
  for (const e of catalog) {
    if (!/^[\w-]{1,40}$/.test(e.id ?? "") || ids.has(e.id)) throw new Error(`library id ${e.id}`);
    ids.add(e.id);
    if (!/^data\/library\/[\w-]+\.json$/.test(e.file ?? "")) throw new Error(`${e.id}: file ${e.file}`);
    if (!Number.isInteger(e.count) || e.count < 1) throw new Error(`${e.id}: count ${e.count}`);
    if (e.phases !== undefined && !(Array.isArray(e.phases) && e.phases.every((x) => [1, 2, 3].includes(x))))
      throw new Error(`${e.id}: phases ${e.phases}`);
  }
  return catalog;
}

/**
 * Fetches a book's puzzles and checks them against the catalog entry and the
 * books the player already has (ids unique across books). Returns the book.
 */
export async function fetchLibraryBook(entry, { base = document.baseURI, others = [] } = {}) {
  const puzzles = await getJson(entry.file, base);
  const book = { ...entry, puzzles };
  if (!Array.isArray(puzzles) || puzzles.length !== entry.count) throw new Error(`${entry.id}: expected ${entry.count} puzzles`);
  checkBooks([...others.filter((b) => b.id !== entry.id), book]);
  return book;
}

/** The fetched books in localStorage. Reads and writes never throw. */
export function createLibraryStore(storage) {
  const all = () => {
    try {
      const raw = storage?.getItem(KEY);
      const data = raw == null ? {} : JSON.parse(raw);
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch {
      return {};
    }
  };
  const write = (data) => {
    try {
      storage?.setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false; // full or blocked: the change lasts for this visit
    }
  };
  return {
    /** { id: { puzzles, fetched_at } } */
    all,
    has: (id) => Boolean(all()[id]),
    save(id, puzzles, now = new Date().toISOString()) {
      const data = all();
      data[id] = { puzzles, fetched_at: now };
      return write(data);
    },
  };
}

/**
 * Which books stand on "Mine bøger" (specs/2026-12-08-laeg-tilbage): true when
 * the player took a book out, false when they put it back in the library,
 * undefined when they never chose. Reads and writes never throw.
 */
export function createShelfStore(storage) {
  const KEY_SHELF = "sudoku-ladder.shelf";
  const all = () => {
    try {
      const data = JSON.parse(storage?.getItem(KEY_SHELF) ?? "{}");
      return data && typeof data === "object" && !Array.isArray(data) ? data : {};
    } catch {
      return {};
    }
  };
  return {
    get: (id) => (typeof all()[id] === "boolean" ? all()[id] : undefined),
    set(id, on) {
      const data = all();
      data[id] = Boolean(on);
      try {
        storage?.setItem(KEY_SHELF, JSON.stringify(data));
        return true;
      } catch {
        return false; // the choice lasts for this visit
      }
    },
  };
}

/**
 * The fetched books that are still in the catalog, in the catalog's order,
 * joined with their entry. A stored book that no longer fits (a different
 * count, or ids that clash with another book) is left out.
 */
export function storedBooks(catalog, stored, builtIn = []) {
  const books = [];
  for (const entry of catalog) {
    const puzzles = stored[entry.id]?.puzzles;
    if (!Array.isArray(puzzles) || puzzles.length !== entry.count) continue;
    const book = { ...entry, puzzles };
    try {
      checkBooks([...builtIn, ...books, book]);
      books.push(book);
    } catch {
      // skip
    }
  }
  return books;
}

/** The book id in a link such as ?bog=expert, or null. */
export function bookParam(search) {
  const id = new URLSearchParams(search).get(BOOK_PARAM);
  return id && /^[\w-]{1,40}$/.test(id) ? id : null;
}

/** The link that opens a book: the site's address with ?bog=<id>. */
export function shareLink(id, base) {
  const url = new URL(base);
  url.search = `?${BOOK_PARAM}=${encodeURIComponent(id)}`;
  url.hash = "";
  return url.href;
}

/** The address without ?bog=, so a reload does not open the book again. */
export function withoutBookParam(href) {
  const url = new URL(href);
  url.searchParams.delete(BOOK_PARAM);
  return url.href;
}
