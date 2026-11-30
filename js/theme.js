// Light/dark theme switch in the header. N8 follows the system setting
// (prefers-color-scheme); the switch overrides it, and the choice is saved
// like the other settings (F20). head.html sets data-theme on <html> before
// the page paints, so a saved dark theme never flashes light.
import { loadSetting, saveSetting } from "./settings.js";

export const THEMES = ["light", "dark"];

/** The theme to show: the saved choice, else the system's. */
export function resolveTheme(saved, systemDark) {
  return THEMES.includes(saved) ? saved : systemDark ? "dark" : "light";
}

export function createThemeSwitch(button, { t, storage, root = document.documentElement, media = matchMedia("(prefers-color-scheme: dark)") }) {
  const apply = () => {
    const theme = resolveTheme(loadSetting(storage, "theme", null), media.matches);
    root.dataset.theme = theme;
    const dark = theme === "dark";
    button.setAttribute("aria-checked", String(dark));
    button.querySelector(".sl-theme-icon").textContent = t(dark ? "theme.icon.dark" : "theme.icon.light");
  };
  button.setAttribute("role", "switch");
  button.setAttribute("aria-label", t("theme.dark"));
  button.title = t("theme.dark");
  const icon = Object.assign(document.createElement("span"), { className: "sl-theme-icon" });
  icon.setAttribute("aria-hidden", "true");
  button.replaceChildren(icon);
  button.addEventListener("click", () => {
    saveSetting(storage, "theme", root.dataset.theme === "dark" ? "light" : "dark");
    apply();
  });
  // Without a saved choice the page keeps following the system.
  media.addEventListener?.("change", apply);
  apply();
  button.hidden = false;
  return { apply };
}
