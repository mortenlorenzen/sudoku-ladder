// Display settings saved in the browser (F20). Reads and writes never throw:
// in a private window or with blocked site data the defaults are used.
const PREFIX = "sudoku-ladder.settings.";

export function loadSetting(storage, name, fallback) {
  try {
    const raw = storage?.getItem(PREFIX + name);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveSetting(storage, name, value) {
  try {
    storage?.setItem(PREFIX + name, JSON.stringify(value));
  } catch {
    // Storage unavailable: the setting lasts until the page is closed.
  }
}

// Storage access itself can throw (e.g. Safari with cookies blocked).
export function browserStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
