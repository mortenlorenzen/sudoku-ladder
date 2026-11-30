import { pickLanguage, loadMessages, applyTranslations, translate } from "./i18n.js";
import { createBoard } from "./board.js";
import { loadBank, pickerList } from "./bank.js";
import { createPicker, phaseLabel, tagLabel } from "./picker.js";

const lang = pickLanguage(navigator.languages ?? [navigator.language]);
document.documentElement.lang = lang;
const [messages, bank] = await Promise.all([loadMessages(lang), loadBank()]);
applyTranslations(document, messages);

const t = (key, params) => translate(messages, key, params);

// Solved puzzles are remembered for this visit. Saving them in the browser
// comes with the rest of the progress in build step 7 (F20).
const solved = new Set();

const info = document.getElementById("puzzle-info");
const showInfo = (p) => {
  info.dataset.id = p.id;
  info.textContent = [t("puzzle.current", { id: p.id }), phaseLabel(t, p), p.techniques.map((tag) => tagLabel(t, tag)).join(", ")].join(" · ");
};

let current = pickerList(bank, {})[0];
let picker = null;
const board = createBoard(document.getElementById("board"), {
  puzzle: current,
  t,
  onSolved: () => {
    solved.add(current.id);
    picker?.render();
  },
});
showInfo(current);

picker = createPicker(document.getElementById("picker"), {
  bank,
  t,
  current: current.id,
  isSolved: (id) => solved.has(id),
  onPick: (p) => {
    current = p;
    board.load(p);
    showInfo(p);
    document.getElementById("puzzle-info").scrollIntoView?.({ block: "start", behavior: "smooth" });
  },
});

document.documentElement.dataset.i18nReady = "true";
