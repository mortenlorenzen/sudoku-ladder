# Byggetrin 7: Offline og tilstand – plan

Kilde: PRD afsnit 7 (trin 7), 4.4 (F20, F21, og de data F23 skal bruge), 5 (N1, N2, N5), 6.1 ("Offline"), 11.3.

1. `js/board-model.js`: spillet får `notation` (0/1/2, F23) og `hints` (det højeste niveau pr. hint, F23). `recordHint()`.
2. `js/progress.js` (ren logik): uret, der kun tæller, mens siden er synlig og opgaven uløst; `encodeGame()`/`decodeGame()`/`checkGame()` for et gemt spil med fortryd-historik; `createStore()` over localStorage; `resultOf()` for en løsning; eksportfilen (`exportData()`, `parseBackup()`, `replaceWith()`) med `schema_version: 1`; `needsReminder()` (F21).
3. `js/board.js`: starter fra et gemt spil (`saved`), kalder `onChange` efter hver handling, gemmer Snyder-tjek og Vis fejl som håndskrift, husker hintets niveau, `snapshot()`.
4. `js/app.js`: genåbner sidste opgave, som den blev forladt; et uløst spil fortsætter, når opgaven vælges igen; en løst opgave starter forfra, mens resultatet bliver; løste opgaver markeres fra resultaterne; tiden gemmes ved `pagehide` og når siden skjules.
5. `js/backup.js` og `#backup`, `#reminder` i `index.qmd`: Eksportér/Importér, opsummering og bekræftelse før import, afvisning af ugyldige filer, påmindelse.
6. Offline: `sw.js` (cache først, sider slås op uden query-streng), `scripts/post-render.mjs` skriver filliste og version ind i `_site/sw.js`, `js/offline.js` registrerer og viser "Ny version – genindlæs" (`#update`).
7. Installérbar: `manifest.webmanifest`, `icons/` (lavet af `scripts/make-icons.mjs`), `head.html` med manifest, `apple-touch-icon` og `theme-color`.
8. Om-afsnittet: "Virker offline" og at spil og statistik gemmes lokalt.
9. Tests: `tests/unit/progress.test.mjs`, `tests/browser/progress.spec.mjs`, `tests/browser/offline.spec.mjs` (N1, N2, N5), axe med bannere og importbekræftelse. Playwright blokerer service workere undtagen i offline-testen.
10. Specs, roadmap, Decisions log, `questions.md`, `retro.md`, `CLAUDE.md` og README. PR, merge med squash, vent på `build-site.yml`.
