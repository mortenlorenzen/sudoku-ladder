import { pickLanguage, loadMessages, applyTranslations, translate } from "./i18n.js";
import { createBoard } from "./board.js";
import { DEMO_PUZZLE } from "./demo-puzzle.js";

const lang = pickLanguage(navigator.languages ?? [navigator.language]);
document.documentElement.lang = lang;
const messages = await loadMessages(lang);
applyTranslations(document, messages);

const t = (key, params) => translate(messages, key, params);
const root = document.getElementById("board");
if (root) createBoard(root, { puzzle: DEMO_PUZZLE, t });

document.documentElement.dataset.i18nReady = "true";
