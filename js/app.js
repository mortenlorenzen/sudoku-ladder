import { pickLanguage, loadMessages, applyTranslations, translate } from "./i18n.js";
import { createBoard } from "./board.js";
import { pickerList } from "./bank.js";
import { loadBooks, bookOf } from "./books.js";
import { createPicker, phaseLabel, tagLabel, profileLabel } from "./picker.js";
import { createReview } from "./review.js";
import { browserStorage } from "./settings.js";
import { createStore, decodeGame, resultOf } from "./progress.js";
import { createBackup } from "./backup.js";
import { registerServiceWorker } from "./offline.js";
import { createThemeSwitch } from "./theme.js";
import { createCelebration } from "./celebrate.js";
import { createTechniques } from "./techniques.js";

const lang = pickLanguage(navigator.languages ?? [navigator.language]);
document.documentElement.lang = lang;
const [messages, books] = await Promise.all([loadMessages(lang), loadBooks()]);
applyTranslations(document, messages);

const t = (key, params) => translate(messages, key, params);

createThemeSwitch(document.getElementById("theme-switch"), { t, storage: browserStorage() });
// Pictures of each technique in the filter help, one phase tab at a time.
createTechniques(document.getElementById("techniques"), { t });

// F20: progress is saved in the browser after every action.
const store = createStore(browserStorage());
// Puzzle ids are unique across books (checkBooks), so progress is kept by id.
const byId = new Map(books.flatMap((b) => b.puzzles.map((p) => [p.id, p])));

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
  if (now !== playing) picker?.render();
  playing = now;
};
const board = createBoard(document.getElementById("board"), {
  puzzle: current,
  saved: savedGame(current),
  t,
  onChange: save,
  onSolved: (game) => {
    store.addResult(current.id, resultOf(game, board.elapsed(), new Date().toISOString()));
    save();
    picker?.render();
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
  lang,
  t,
  current: current.id,
  solvedAt: (id) => store.solvedAt(id),
  isPlaying: (id) => store.isPlaying(id),
  onPick: (p) => {
    save();
    current = p;
    store.setCurrent(p.id);
    // A game in progress continues; a solved puzzle shows its solution and
    // the review, with "Spil forfra" to play it again.
    const opened = gameToOpen(p);
    board.load(p, opened);
    save();
    celebration.hide();
    if (board.state.solved) review.show(p);
    else review.hide();
    showInfo(p);
    document.getElementById("puzzle-info").scrollIntoView?.({ block: "start", behavior: "smooth" });
  },
});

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
