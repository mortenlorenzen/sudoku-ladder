// A small, random animal cheers when a puzzle is solved (owner's wish, not in
// the PRD). Emoji only: no images, nothing to download, no library. The status
// line still says "Løst!" for screen readers, so this is decoration only.
import { loadSetting, saveSetting } from "./settings.js";

// Each id has "celebrate.<id>.emoji" and "celebrate.<id>.text" in i18n/da.json.
export const ANIMALS = [
  "fox", "cat", "dog", "frog", "owl", "penguin", "rabbit", "bear", "panda", "koala",
  "hedgehog", "otter", "turtle", "octopus", "unicorn", "lion", "monkey", "chick", "whale", "hamster",
];

/** A random animal, never the same as the last one. */
export function pickAnimal(random = Math.random, last = null) {
  const pool = ANIMALS.filter((a) => a !== last);
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}

// Long enough to read and enjoy; a tap on the animal closes it sooner.
export const SHOW_MS = 12000;

export function createCelebration(el, { t, storage, random = Math.random }) {
  el.setAttribute("aria-hidden", "true");
  const emoji = Object.assign(document.createElement("span"), { className: "sl-celebrate-animal" });
  const text = Object.assign(document.createElement("span"), { className: "sl-celebrate-text" });
  el.replaceChildren(emoji, text);
  el.addEventListener("click", () => hide());
  let timer = null;

  function hide() {
    clearTimeout(timer);
    el.hidden = true;
    el.classList.remove("sl-celebrate-on");
  }

  function show() {
    const animal = pickAnimal(random, loadSetting(storage, "lastAnimal", null));
    saveSetting(storage, "lastAnimal", animal);
    emoji.textContent = t(`celebrate.${animal}.emoji`);
    text.textContent = t(`celebrate.${animal}.text`);
    el.dataset.animal = animal;
    el.hidden = false;
    // Restart the animation if two puzzles are solved within SHOW_MS.
    el.classList.remove("sl-celebrate-on");
    void el.offsetWidth;
    el.classList.add("sl-celebrate-on");
    clearTimeout(timer);
    timer = setTimeout(hide, SHOW_MS);
    return animal;
  }

  hide();
  return { show, hide };
}
