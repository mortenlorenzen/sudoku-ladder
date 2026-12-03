// Saved progress (PRD F20, F21, F23) as pure logic: encoding a game for
// localStorage, the clock that only runs while the page is visible, the store
// over a Storage-like object, and the export/import file. No DOM, so Node
// tests can import it. Every read and write tolerates broken storage: in a
// private window or with blocked site data the app still works for the visit.

export const PREFIX = "sudoku-ladder.";
export const SCHEMA_VERSION = 1;
export const SETTING_NAMES = ["handwriting", "snyderCheck", "showErrors"];
export const MODE_NAMES = ["pen", "snyder", "candidates"];
export const REMINDER_DAYS = 14;

const GAME_PREFIX = PREFIX + "game.";
const SETTING_PREFIX = PREFIX + "settings.";
const KEY_CURRENT = PREFIX + "current";
const KEY_RESULTS = PREFIX + "results";
const KEY_LAST_EXPORT = PREFIX + "lastExport";

// --- the clock (F20: time only runs while the page is visible and unsolved) --

export function createClock(elapsed = 0) {
  return { elapsed, since: null };
}

export function startClock(clock, now) {
  if (clock.since == null) clock.since = now;
}

export function stopClock(clock, now) {
  if (clock.since != null) {
    clock.elapsed += Math.max(0, now - clock.since);
    clock.since = null;
  }
}

export function readClock(clock, now) {
  return clock.elapsed + (clock.since == null ? 0 : Math.max(0, now - clock.since));
}

// --- one game <-> JSON ----------------------------------------------------------

const isInt = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;

function fail(why) {
  throw new Error(`invalid saved game: ${why}`);
}

/** A game from board-model.js plus the board's own state, as plain JSON. */
export function encodeGame(game, givens, { mode = "pen", elapsed = 0, hintLevel = 0 } = {}) {
  const change = (ch) => [ch.i, ch.before.value, ch.before.snyder, ch.before.candidates, ch.after.value, ch.after.snyder, ch.after.candidates];
  return {
    givens,
    values: game.cells.map((c) => c.value).join(""),
    snyder: game.cells.map((c) => c.snyder),
    candidates: game.cells.map((c) => c.candidates),
    history: game.history.map((a) => a.map(change)),
    future: game.future.map((a) => a.map(change)),
    push: game.push,
    mode,
    elapsed_ms: Math.round(elapsed),
    hints: [...game.hints],
    hint_level: hintLevel,
    notation: game.notation,
  };
}

function decodeActions(list, givenAt) {
  if (!Array.isArray(list)) fail("history");
  return list.map((action) => {
    if (!Array.isArray(action) || action.length === 0) fail("action");
    return action.map((ch) => {
      if (!Array.isArray(ch) || ch.length !== 7) fail("change");
      const [i, bv, bs, bc, av, as, ac] = ch;
      if (!isInt(i, 0, 80) || givenAt(i)) fail("change cell");
      for (const v of [bv, av]) if (!isInt(v, 0, 9)) fail("change value");
      for (const m of [bs, bc, as, ac]) if (!isInt(m, 0, 511)) fail("change notes");
      return { i, before: { value: bv, snyder: bs, candidates: bc }, after: { value: av, snyder: as, candidates: ac } };
    });
  });
}

/** Checks the shape of a saved game. Throws on anything the board could not load. */
export function checkGame(data) {
  if (!data || typeof data !== "object") fail("not an object");
  if (typeof data.givens !== "string" || !/^[0-9]{81}$/.test(data.givens)) fail("givens");
  if (typeof data.values !== "string" || !/^[0-9]{81}$/.test(data.values)) fail("values");
  for (let i = 0; i < 81; i++) {
    if (data.givens[i] !== "0" && data.values[i] !== data.givens[i]) fail("a given was changed");
  }
  for (const k of ["snyder", "candidates"]) {
    if (!Array.isArray(data[k]) || data[k].length !== 81 || !data[k].every((m) => isInt(m, 0, 511))) fail(k);
  }
  const givenAt = (i) => data.givens[i] !== "0";
  const history = decodeActions(data.history, givenAt);
  const future = decodeActions(data.future, givenAt);
  if (data.push != null && !isInt(data.push, 0, 80)) fail("push");
  if (!MODE_NAMES.includes(data.mode)) fail("mode");
  if (!isInt(data.elapsed_ms, 0, Number.MAX_SAFE_INTEGER)) fail("elapsed_ms");
  if (!Array.isArray(data.hints) || !data.hints.every((l) => isInt(l, 1, 4))) fail("hints");
  if (!isInt(data.hint_level, 0, 4)) fail("hint_level");
  if (!isInt(data.notation, 0, 2)) fail("notation");
  return { history, future };
}

/** The saved game for a puzzle { givens, solution }, in board-model.js shape. */
export function decodeGame(data, puzzle) {
  const { history, future } = checkGame(data);
  if (data.givens !== puzzle.givens) fail("another puzzle");
  return {
    game: {
      solution: [...puzzle.solution].map(Number),
      cells: [...data.values].map((v, i) => ({
        given: data.givens[i] !== "0",
        value: Number(v),
        snyder: data.snyder[i],
        candidates: data.candidates[i],
      })),
      history,
      future,
      push: data.push ?? null,
      notation: data.notation,
      hints: [...data.hints],
    },
    mode: data.mode,
    elapsed: data.elapsed_ms,
    hintLevel: data.hint_level,
  };
}

// --- results (data for the statistics, F23) ---------------------------------

/** One solve of a puzzle: what F23 counts. */
export function resultOf(game, elapsed, solvedAt) {
  return { solved_at: solvedAt, time_ms: Math.round(elapsed), hints: [...game.hints], notation: game.notation };
}

function checkResults(results) {
  if (!results || typeof results !== "object" || Array.isArray(results)) throw new Error("results");
  for (const list of Object.values(results)) {
    if (!Array.isArray(list)) throw new Error("results list");
    for (const r of list) {
      if (!r || typeof r.solved_at !== "string" || Number.isNaN(Date.parse(r.solved_at))) throw new Error("solved_at");
      if (!isInt(r.time_ms, 0, Number.MAX_SAFE_INTEGER)) throw new Error("time_ms");
      if (!Array.isArray(r.hints) || !r.hints.every((l) => isInt(l, 1, 4))) throw new Error("hints");
      if (!isInt(r.notation, 0, 2)) throw new Error("notation");
    }
  }
}

/**
 * True for a saved game with at least one digit or note written and at least
 * one empty cell. Opening a puzzle saves it at once, so an untouched game does
 * not count as started.
 */
export function isStarted(data) {
  if (!data || typeof data.values !== "string" || typeof data.givens !== "string") return false;
  if (!data.values.includes("0")) return false;
  const notes = (list) => Array.isArray(list) && list.some((m) => m !== 0);
  return data.values !== data.givens || notes(data.snyder) || notes(data.candidates);
}

// --- the store over localStorage ---------------------------------------------

function read(storage, key, fallback) {
  try {
    const raw = storage?.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(storage, key, value) {
  try {
    if (value === undefined) storage?.removeItem(key);
    else storage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // full or blocked: progress lasts until the page is closed
  }
}

function ownKeys(storage) {
  const keys = [];
  try {
    for (let k = 0; k < (storage?.length ?? 0); k++) {
      const key = storage.key(k);
      if (key?.startsWith(PREFIX)) keys.push(key);
    }
  } catch {
    // unreadable storage has no keys
  }
  return keys;
}

export function createStore(storage) {
  // A copy in memory, so the visit keeps working when storage writes fail.
  const memo = new Map();
  const get = (key, fallback) => (memo.has(key) ? memo.get(key) : read(storage, key, fallback));
  const set = (key, value) => {
    memo.set(key, value);
    write(storage, key, value);
  };

  return {
    current: () => get(KEY_CURRENT, null),
    setCurrent: (id) => set(KEY_CURRENT, id),
    game: (id) => get(GAME_PREFIX + id, null),
    saveGame: (id, data) => set(GAME_PREFIX + id, data),
    results: () => get(KEY_RESULTS, {}),
    addResult(id, result) {
      const all = { ...this.results() };
      all[id] = [...(all[id] ?? []), result];
      set(KEY_RESULTS, all);
    },
    isSolved(id) {
      return (this.results()[id]?.length ?? 0) > 0;
    },
    /** When the puzzle was last solved (ISO string), or null. */
    solvedAt(id) {
      const list = this.results()[id] ?? [];
      return list.length ? list[list.length - 1].solved_at : null;
    },
    /** A saved game that has been started but is not finished. */
    isPlaying(id) {
      return isStarted(this.game(id));
    },
    lastExport: () => get(KEY_LAST_EXPORT, null),
    setLastExport: (iso) => set(KEY_LAST_EXPORT, iso),

    /** Everything saved, as the export file's object (F21). */
    exportData(now) {
      const settings = {};
      for (const name of SETTING_NAMES) {
        const v = get(SETTING_PREFIX + name, undefined);
        if (v !== undefined) settings[name] = v;
      }
      const games = {};
      const ids = new Set([...ownKeys(storage), ...memo.keys()].filter((k) => k.startsWith(GAME_PREFIX)));
      for (const key of [...ids].sort()) {
        const g = get(key, null);
        if (g) games[key.slice(GAME_PREFIX.length)] = g;
      }
      return {
        schema_version: SCHEMA_VERSION,
        app: "sudoku-ladder",
        exported_at: new Date(now).toISOString(),
        current: this.current(),
        settings,
        games,
        results: this.results(),
      };
    },

    /** Replaces all local data with a checked export (F21). */
    replaceWith(data) {
      for (const key of new Set([...ownKeys(storage), ...memo.keys()])) {
        memo.delete(key);
        write(storage, key, undefined);
      }
      for (const [name, v] of Object.entries(data.settings)) set(SETTING_PREFIX + name, v);
      for (const [id, g] of Object.entries(data.games)) set(GAME_PREFIX + id, g);
      set(KEY_RESULTS, data.results);
      if (data.current != null) set(KEY_CURRENT, data.current);
      // The file just read counts as an export, so no reminder follows at once.
      set(KEY_LAST_EXPORT, data.exported_at);
    },
  };
}

// --- export file (F21) ----------------------------------------------------------

/** "sudoku-ladder-2026-11-30.json" for the local date. */
export function exportFileName(now) {
  const d = new Date(now);
  const pad = (n) => String(n).padStart(2, "0");
  return `sudoku-ladder-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

/**
 * Reads an export file's text. Returns { ok: true, data, summary } or
 * { ok: false } for anything with an unknown or invalid format, so nothing is
 * changed (F21).
 */
export function parseBackup(text) {
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("not an object");
    if (data.schema_version !== SCHEMA_VERSION || data.app !== "sudoku-ladder") throw new Error("schema_version");
    if (typeof data.exported_at !== "string" || Number.isNaN(Date.parse(data.exported_at))) throw new Error("exported_at");
    if (data.current != null && typeof data.current !== "string") throw new Error("current");
    if (!data.settings || typeof data.settings !== "object" || Array.isArray(data.settings)) throw new Error("settings");
    for (const [name, v] of Object.entries(data.settings)) {
      if (!SETTING_NAMES.includes(name) || typeof v !== "boolean") throw new Error("setting");
    }
    if (!data.games || typeof data.games !== "object" || Array.isArray(data.games)) throw new Error("games");
    let inProgress = 0;
    for (const [id, g] of Object.entries(data.games)) {
      if (!/^[\w-]{1,40}$/.test(id)) throw new Error("game id");
      checkGame(g);
      if (g.values.includes("0")) inProgress++;
    }
    checkResults(data.results);
    const solvedIds = Object.keys(data.results).filter((id) => data.results[id].length > 0);
    return {
      ok: true,
      data,
      summary: {
        exportedAt: data.exported_at,
        games: inProgress,
        solved: solvedIds.length,
        settings: Object.keys(data.settings).length,
      },
    };
  } catch {
    return { ok: false };
  }
}

/**
 * F21: remind to export when at least one puzzle was solved since the last
 * export and that export is more than 14 days old, or never happened.
 */
export function needsReminder(results, lastExport, now) {
  const last = lastExport ? Date.parse(lastExport) : null;
  if (last != null && now - last <= REMINDER_DAYS * 24 * 60 * 60 * 1000) return false;
  return Object.values(results).some((list) => list.some((r) => last == null || Date.parse(r.solved_at) > last));
}
