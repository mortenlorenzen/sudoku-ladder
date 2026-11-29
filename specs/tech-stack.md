# Tech stack

Uddrag af `docs/sudoku-app-prd.md` afsnit 6. PRD'en gælder, hvis de to er uenige.

| Lag | Valg |
|---|---|
| Sudoku-logik | `js/sudoku.js`: rene ES-modul-funktioner uden afhængigheder, brugt af både Node og browseren (byggetrin 3) |
| Opgavebank | `scripts/generate-puzzles.mjs` med fast seed → `data/puzzles.json`, committet (byggetrin 4) |
| Site | Quarto 1.11.9, standardtema, Observable JS til vælger, statistik og indstillinger |
| Spillebræt | `js/board.js`, selvstændig DOM-komponent (byggetrin 2) |
| Offline | `sw.js` + manifest, versioneret af et `post-render`-script (byggetrin 7) |
| Sprog | `i18n/da.json`, indlæst af `js/i18n.js` (N10) |
| Tests | `./run-tests.sh`: `node --test` + Playwright (WebKit) mod `_site` |
| CI | `.github/workflows/test.yml` (PR, check `test`) og `build-site.yml` (push til `main` → GitHub Pages) |
| Hosting | GitHub Pages med "GitHub Actions" som kilde, under `/sudoku-ladder/` |

## Decisions log

| Dato | Beslutning | Begrundelse |
|---|---|---|
| 2026-11-29 | Kun `index.qmd` renderes (`project.render` i `_quarto.yml`) | Ellers renderer Quarto også `docs/`, `specs/`, `README.md` og `CLAUDE.md` ind i sitet |
| 2026-11-29 | `website.search: false` | Appen har ingen sider at søge i. Det sparer en fil og et script |
| 2026-11-29 | Tekst sættes på siden via `data-i18n="nøgle"`, som `js/i18n.js` udfylder efter `navigator.languages` | Holder al tekst i `i18n/da.json` (N10), og nøglerne kan findes statisk af testen |
| 2026-11-29 | Testrunner til browsertests er `@playwright/test` med to WebKit-projekter: iPhone 13 og Desktop Safari | N7 kræver WebKit og iPhone-viewport; Mac-Safari dækkes af desktop-projektet |
| 2026-11-29 | `tests/serve.mjs`, en lille Node-server uden afhængigheder, serverer `_site` under `/sudoku-ladder/` | Tester de samme relative stier som på GitHub Pages |
| 2026-11-29 | axe-core tilføjes først i byggetrin 2, hvor N8 testes | Trin 1 har ingen tests, der bruger det |
| 2026-11-29 | `build-site.yml` kører hele `./run-tests.sh` (som også renderer) og udgiver derefter `_site` | Et site udgives aldrig uden grønne tests, og der renderes kun én gang |
| 2026-11-29 | Unit-tests ligger i `tests/unit/`, så `tests/fixtures/` kan bruges til data fra byggetrin 3 | Holder testkode og fixtures adskilt |
