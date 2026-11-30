# Opfølgning: mine tal i håndskrift – plan

Ejeren ønskede en indstilling, der viser de tal, man selv skriver (Pen-tal), i håndskrift. Givne tal skal se ud som før. Det er en lille opfølgning, ikke et byggetrin fra PRD 7.

1. Vælg en fri håndskrift med tydelige cifre: Patrick Hand (SIL OFL 1.1). Læg den uændrede `latin`-fil (woff2, 24 KB) og licensen i `fonts/` og tag mappen med i `_quarto.yml`.
2. `css/board.css` får en `@font-face` med relativ sti og en regel, der kun gælder Pen-tal (også i gennemgangen), når `<html>` har klassen `sl-handwriting`.
3. En ny afkrydsning "Mine tal i håndskrift" ved Snyder-tjek og Vis fejl. Teksten ligger i `i18n/da.json` (N10).
4. Valget gemmes i localStorage via `js/settings.js` (F20), som aldrig kaster en fejl, hvis lageret er spærret.
5. Tests: `tests/unit/settings.test.mjs` og `tests/browser/handwriting.spec.mjs`.
