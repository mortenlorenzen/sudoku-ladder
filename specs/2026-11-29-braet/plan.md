# Byggetrin 2: Bræt – plan

Kilde: PRD afsnit 7 (trin 2), 4.2 (F11–F15), 5 (N6–N8), 6.1 og 11.

1. `js/board-model.js`: ren tilstand uden DOM. Felter med givne tal, Pen-tal og noter (bitmasker), handlinger (`input`, `erase`) med fortryd/gentag som én historik, tæller pr. tal, fejl mod løsningen, løst-tilstand og fremhævningstal.
2. `js/keys.js`: tastatur efter `event.code` (F14), som ren funktion.
3. `js/board.js`: komponenten. Bygger brættet, talknapperne 1–9, Slet, Fortryd, Gentag, vælgeren for noteform og afkrydsningsfeltet "Vis fejl". Hvert tryk opdaterer tilstand og DOM synkront (N6).
4. `css/board.css`: lyst og mørkt tema efter `prefers-color-scheme`, kontrast ≥ 4,5:1, markeringer med både farve og tegn (N8), knapper ≥ 44×44, stående og liggende fra 320 px (N7).
5. `js/demo-puzzle.js`: den faste opgave fra PRD 6.3, indtil opgavebanken kommer (trin 4). `js/app.js` sætter brættet ind på forsiden.
6. Tekst i `i18n/da.json`; `translate()` får pladsholdere som `{digit}`.
7. Tests: unit-tests for model og taster; Playwright-tests, der spiller opgaven færdig med tastatur og med touch, N6, F11, F12, F15, N7 og N8 (axe-core og direkte kontrastmåling).
8. Specs, roadmap, Decisions log, `questions.md` og `retro.md` opdateres. PR, merge med squash, vent på `build-site.yml`.
