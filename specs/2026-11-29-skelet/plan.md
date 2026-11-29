# Byggetrin 1: Skelet – plan

Kilde: PRD afsnit 7 (trin 1), 6.1, 6.2, 11.1 og 11.4.

1. Quarto-site (`_quarto.yml`, `index.qmd`) med standardtema, `lang: da`, og kun `index.qmd` renderet.
2. Sprogfil `i18n/da.json` og `js/i18n.js`, der vælger sprog efter browseren (dansk som standard) og udfylder `data-i18n`-elementer. `js/app.js` starter det.
3. `package.json` (MIT, `type: module`) med `@playwright/test` som udviklingsafhængighed.
4. `run-tests.sh`: del 1 `node --test`, del 2 `quarto render` + Playwright (WebKit). Tydelig fejl, hvis Quarto eller WebKit mangler. `SKIP_BROWSER_TESTS=1` springer del 2 over.
5. Tests: N3/N4 i browseren, N9 og N10 i `node --test`.
6. CI: `test.yml` (job `test` på hver PR) og `build-site.yml` (tests, render, `upload-pages-artifact`, `deploy-pages` ved push til `main`).
7. Specs: `mission.md`, `tech-stack.md` med Decisions log, `roadmap.md`, `questions.md`, `retro.md` og denne mappe. `CLAUDE.md` med testkommando og regler.
8. PR til `main`, merge med squash, når testene og CI er grønne. Vent på, at `build-site.yml` på `main` er grøn.
