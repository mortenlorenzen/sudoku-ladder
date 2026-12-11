import { loadMessages, applyTranslations, translate } from "./i18n.js";
import { chooseLanguage, savedLanguage, createLanguageSwitch } from "./language.js";
import { createBoard } from "./board.js";
import { pickerList } from "./bank.js";
import { loadBooks, bookOf, bookPhases, bookProgress } from "./books.js";
import { createPicker, phaseLabel, tagLabel, profileLabel } from "./picker.js";
import { createReview } from "./review.js";
import { browserStorage } from "./settings.js";
import { createStore, decodeGame, resultOf } from "./progress.js";
import { createBackup } from "./backup.js";
import { registerServiceWorker } from "./offline.js";
import { createThemeSwitch } from "./theme.js";
import { createCelebration } from "./celebrate.js";
import { loadCatalog, createLibraryStore, createShelfStore, storedBooks, fetchLibraryBook, bookParam, withoutBookParam } from "./library.js";
import { createLibrary } from "./library-view.js";
import { createCounter } from "./count.js";
import { createTechniques } from "./techniques.js";

// The saved choice from the language switch, else the browser's language (N10).
const lang = chooseLanguage(savedLanguage(browserStorage()), navigator.languages ?? [navigator.language]);
document.documentElement.lang = lang;
const [messages, builtIn, catalog] = await Promise.all([
  loadMessages(lang),
  loadBooks(),
  // The library's catalog; without it the app still works with its own books.
  loadCatalog().catch(() => []),
]);
applyTranslations(document, messages);

const t = (key, params) => translate(messages, key, params);

createThemeSwitch(document.getElementById("theme-switch"), { t, storage: browserStorage() });
createLanguageSwitch(document.getElementById("language-switch"), { t, storage: browserStorage() });
// Pictures of each technique in the filter help, one phase tab at a time.
createTechniques(document.getElementById("techniques"), { t });

// F20: progress is saved in the browser after every action.
const store = createStore(browserStorage());
// Books fetched from the library are kept in the browser and join the built-in ones.
const libraryStore = createLibraryStore(browserStorage());
// The library's rows: built-in books that belong there (the practice book)
// first, then the catalog.
const libraryRows = [
  ...builtIn.filter((b) => b.shelf === "library").map(({ puzzles, ...b }) => ({ ...b, count: puzzles.length, phases: bookPhases(puzzles) })),
  ...catalog,
];
// Which books stand on "Mine bøger"; a library book can be put back.
const shelfStore = createShelfStore(browserStorage());
// A built-in book that belongs in the library (the practice book) is on the
// shelf only once the player opened it or played in it (specs/2026-12-08-oevebogen).
const played = (book) => book.puzzles.some((p) => store.isSolved(p.id) || store.isPlaying(p.id) || p.id === store.current());
const onShelf = (id) => {
  const chosen = shelfStore.get(id);
  if (chosen !== undefined) return chosen;
  const book = books.find((b) => b.id === id);
  return !book || book.shelf !== "library" || played(book);
};
const books = [...builtIn, ...storedBooks(catalog, libraryStore.all(), builtIn)];
// Anonymous, cookie-free counting of the library; off until a site code is set.
const counter = createCounter();
// Puzzle ids are unique across books (checkBooks), so progress is kept by id.
const byId = new Map(books.flatMap((b) => b.puzzles.map((p) => [p.id, p])));
const addPuzzles = (book) => book.puzzles.forEach((p) => byId.set(p.id, p));

// A saved game for the puzzle, or null when there is none or it cannot be read.
function savedGame(puzzle, { unsolvedOnly = false } = {}) {
  const data = store.game(puzzle.id);
  if (!data) return null;
  try {
    const saved = decodeGame(data, puzzle);
    if (unsolvedOnly && saved.game.cells.every((c, i) => c.value === saved.game.solution[i])) return null;
    return saved;
  } catch {
    return null;
  }
}

// A solved puzzle opens solved: the last solved game if it is still saved,
// otherwise the solution written in Pen, so the review can be opened again.
function solvedGame(puzzle) {
  const saved = savedGame(puzzle);
  if (saved && saved.game.cells.every((c, i) => c.value === saved.game.solution[i])) return saved;
  const results = store.results()[puzzle.id] ?? [];
  const last = results[results.length - 1];
  const solution = [...puzzle.solution].map(Number);
  return {
    game: {
      solution,
      cells: solution.map((value, i) => ({ given: puzzle.givens[i] !== "0", value, snyder: 0, candidates: 0 })),
      history: [],
      future: [],
      push: null,
      notation: last?.notation ?? 0,
      hints: [...(last?.hints ?? [])],
    },
    mode: "pen",
    elapsed: last?.time_ms ?? 0,
    hintLevel: 0,
  };
}

// What picking a puzzle opens: a game in progress continues, a solved puzzle
// shows its solution, anything else starts (or continues) as saved.
function gameToOpen(puzzle) {
  if (store.isPlaying(puzzle.id)) return savedGame(puzzle);
  if (store.isSolved(puzzle.id)) return solvedGame(puzzle);
  return savedGame(puzzle, { unsolvedOnly: true });
}

const info = document.getElementById("puzzle-info");
const showInfo = (p) => {
  info.dataset.id = p.id;
  info.textContent = [
    t("puzzle.current", { id: p.id }),
    ...(p.profile ? [profileLabel(t, p.profile)] : []),
    phaseLabel(t, p),
    p.techniques.map((tag) => tagLabel(t, tag)).join(", "),
  ].join(" · ");
};

// The last puzzle played comes back as it was left, solved or not. The first
// visit opens the first puzzle of the first book.
let current = byId.get(store.current()) ?? pickerList(books[0].puzzles, {}, books[0].profiles)[0];
let picker = null;
let backup = null;
let library = null;
// F19: the review of the solver's solution appears once the puzzle is solved.
// "Spil forfra" there starts a solved puzzle again; its result stays.
const review = createReview(document.getElementById("review"), { t, onRestart: () => restart() });
// A random animal cheers each new solution (not when a solved game is reopened).
const celebration = createCelebration(document.getElementById("celebrate"), { t, storage: browserStorage() });
// Off after an import, so the reload does not write the old game back.
let saving = true;
// The picker marks games in progress, so it is redrawn when that changes.
let playing = false;
const save = () => {
  if (!saving) return;
  store.saveGame(current.id, board.snapshot());
  const now = store.isPlaying(current.id);
  if (now !== playing) {
    picker?.render();
    library?.render();
  }
  playing = now;
};
const board = createBoard(document.getElementById("board"), {
  puzzle: current,
  saved: savedGame(current),
  t,
  onChange: save,
  restartSlot: document.getElementById("restart"),
  onSolved: (game) => {
    // The first solved puzzle of a book tells whether the book holds on to players.
    const book = bookOf(books, current.id);
    if (book && !book.puzzles.some((p) => store.isSolved(p.id))) counter.count("loest", book.id);
    store.addResult(current.id, resultOf(game, board.elapsed(), new Date().toISOString()));
    save();
    picker?.render();
    library?.render();
    backup?.render();
    review.show(current);
    celebration.show();
  },
});
store.setCurrent(current.id);
playing = store.isPlaying(current.id);
if (board.state.solved) review.show(current);
showInfo(current);
// The time is saved when the page is closed or hidden (F20).
addEventListener("pagehide", save);

picker = createPicker(document.getElementById("picker"), {
  books,
  // The book that holds the current puzzle is open.
  book: bookOf(books, current.id).id,
  onShelf,
  canShelve: (id) => libraryRows.some((e) => e.id === id) && books.some((b) => b.id === id),
  onShelve: (id) => shelve(id),
  lang,
  t,
  current: current.id,
  solvedAt: (id) => store.solvedAt(id),
  isPlaying: (id) => store.isPlaying(id),
  onPick: (p) => {
    pick(p);
    document.getElementById("puzzle-info").scrollIntoView?.({ block: "start", behavior: "smooth" });
  },
});

// Opens a puzzle. A game in progress continues; a solved puzzle shows its
// solution and the review, with "Spil forfra" to play it again.
function pick(p) {
  save();
  current = p;
  store.setCurrent(p.id);
  board.load(p, gameToOpen(p));
  save();
  celebration.hide();
  if (board.state.solved) review.show(p);
  else review.hide();
  showInfo(p);
}

// Opens a book in the picker and, unless the current puzzle is in it, its
// first puzzle not yet solved.
function openBook(id) {
  // Opening a book from the library puts it back on "Mine bøger".
  if (!onShelf(id)) shelfStore.set(id, true);
  if (!picker.openBook(id)) return;
  const book = books.find((b) => b.id === id);
  if (!book.puzzles.some((p) => p.id === current.id)) {
    const list = pickerList(book.puzzles, {}, book.profiles ?? []);
    const p = list.find((x) => !store.isSolved(x.id)) ?? list[0];
    pick(p);
    picker.state.current = p.id;
    picker.render();
  }
  document.getElementById("picker").scrollIntoView?.({ block: "start", behavior: "smooth" });
}

// "Læg tilbage i Biblioteket": the book leaves "Mine bøger" but keeps its
// puzzles and progress; "Åbn" in the library brings it back.
function shelve(id) {
  shelfStore.set(id, false);
  const next = books.find((b) => b.id !== id && onShelf(b.id)) ?? books[0];
  openBook(next.id);
  library.status(id, t("library.shelved"));
}

// The library: the catalog is in the app, a book's puzzles are fetched on "Hent".
library = createLibrary(document.getElementById("library"), {
  catalog: libraryRows,
  lang,
  t,
  isFetched: (id) => books.some((b) => b.id === id),
  progress: (id) => {
    const book = books.find((b) => b.id === id);
    return book
      ? bookProgress(book.puzzles, { isSolved: (p) => store.isSolved(p), isPlaying: (p) => store.isPlaying(p) })
      : { solved: 0, n: 0, status: "new" };
  },
  fetchBook: async (entry) => {
    const book = await fetchLibraryBook(entry, { others: books });
    libraryStore.save(entry.id, book.puzzles);
    addPuzzles(book);
    picker.addBook(book);
    counter.count("hentet", entry.id);
  },
  openBook,
  // Only the library's own books are counted, not the built-in ones.
  onSeen: (id) => catalog.some((e) => e.id === id) && counter.count("vist", id),
});
if (libraryRows.length === 0) document.getElementById("library").hidden = true;

// A link with ?bog=<id> opens that book, fetching it from the library first.
const linked = bookParam(location.search);
if (linked) {
  history.replaceState(history.state, "", withoutBookParam(location.href));
  if (books.some((b) => b.id === linked)) openBook(linked);
  else if (catalog.some((e) => e.id === linked)) {
    library.scrollTo(linked);
    library.fetch(linked);
  }
}

function restart() {
  board.load(current, null);
  save();
  review.hide();
  celebration.hide();
  document.getElementById("puzzle-info").scrollIntoView?.({ block: "start", behavior: "smooth" });
}

// F21: export and import of all progress, and the reminder to export.
backup = createBackup(
  { section: document.getElementById("backup"), reminder: document.getElementById("reminder") },
  {
    store,
    t,
    beforeExport: save,
    afterImport: () => {
      saving = false;
      location.reload();
    },
  },
);

// N1: the service worker keeps the app working offline and announces new versions.
registerServiceWorker(document.getElementById("update"), { t });

document.documentElement.dataset.i18nReady = "true";
