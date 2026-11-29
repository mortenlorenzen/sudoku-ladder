import { pickLanguage, loadMessages, applyTranslations } from "./i18n.js";

const lang = pickLanguage(navigator.languages ?? [navigator.language]);
document.documentElement.lang = lang;
const messages = await loadMessages(lang);
applyTranslations(document, messages);
document.documentElement.dataset.i18nReady = "true";
