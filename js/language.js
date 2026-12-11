// Language switch in the header (owner's wish, specs/2026-12-11-engelsk).
// The language is the saved choice, else the browser's (N10). The switch
// shows the other language by name; choosing it saves the choice and reloads,
// so every part of the page is drawn again in the new language.
import { pickLanguage } from "./i18n.js";
import { loadSetting, saveSetting } from "./settings.js";

/** The language to show: the saved choice first, then the browser's languages. */
export function chooseLanguage(saved, browser = []) {
  return pickLanguage([...(saved ? [saved] : []), ...browser]);
}

export function createLanguageSwitch(link, { t, storage, reload = () => location.reload() }) {
  const target = t("language.switch.target");
  link.textContent = t("language.switch");
  link.lang = target;
  link.hreflang = target;
  // The visible short name is the accessible name (WCAG 2.5.3); the full
  // sentence is the description, shown as a tooltip.
  link.title = t("language.switch.label");
  link.addEventListener("click", (e) => {
    e.preventDefault();
    saveSetting(storage, "language", target);
    reload();
  });
  link.hidden = false;
}

export const savedLanguage = (storage) => loadSetting(storage, "language", null);
