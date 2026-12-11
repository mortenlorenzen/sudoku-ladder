// Minimal i18n: all user-facing text lives in i18n/<lang>.json (PRD N10).
// Pure helpers are exported so Node tests can import this module.

export const DEFAULT_LANGUAGE = "da";
export const AVAILABLE_LANGUAGES = ["da", "en"];

// Pick the first browser language we have a file for, falling back to Danish.
export function pickLanguage(preferred = [], available = AVAILABLE_LANGUAGES) {
  for (const tag of preferred) {
    const base = String(tag).toLowerCase().split("-")[0];
    if (available.includes(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

// Look up a key; a missing key returns the key itself so gaps are visible.
// Placeholders like {digit} are filled from params.
export function translate(messages, key, params) {
  const text = Object.prototype.hasOwnProperty.call(messages, key) ? messages[key] : key;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m));
}

// Fetch the language file relative to the page, so it works under /sudoku-ladder/.
// "no-cache" revalidates with the server (a cheap 304 when unchanged), so a new
// release never pairs fresh code with a stale language file that lacks its keys.
export async function loadMessages(lang, base = document.baseURI) {
  const res = await fetch(new URL(`i18n/${lang}.json`, base), { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load i18n/${lang}.json`);
  return res.json();
}

// Fill every element carrying data-i18n with its translated text, and every
// link carrying data-i18n-href with the page for this language (om.html or about.html).
export function applyTranslations(root, messages) {
  for (const el of root.querySelectorAll("[data-i18n]")) {
    el.textContent = translate(messages, el.dataset.i18n);
  }
  for (const el of root.querySelectorAll("[data-i18n-href]")) {
    el.setAttribute("href", translate(messages, el.dataset.i18nHref));
  }
}
