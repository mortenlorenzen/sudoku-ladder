# Byggetrin 6: Solver d–g, hints og gennemgang – plan

Kilde: PRD afsnit 7 (trin 6), 4.1.1, 4.1.2, 4.3 (F16–F19), 6.1, N6 og 11.

1. `js/sudoku.js`:
   - Fase 2 (række 4–6 i 4.1.2): `findPhase2Move(grid, elim2)` bygger på samme fikspunkt som Snyder-tjekket (`phase2Places()`, som `snyderPlaces()` nu kalder). Først singler, som murene og udledning 1 viser (`snyder-single`), så Hidden Pair (`snyder-hidden-pair`) og stablede par (`snyder-stacked-pairs`) som sletninger. Hvert træk har `noteDigits`: de tal, der skal have Snyder-noter.
   - Fase 3 (række 7–11): `fullCandidates()` skriver alle kandidater, når fase 3 første gang er nødvendig, og `findCandidateSingle()`, `findCandidateWalls()`, `findNakedSubset()`, `findHiddenSubset()` og `findXWing()` finder træk på kandidaterne i tabellens rækkefølge.
   - `findMove(grid, memory)`, `applyMove()`, `solve()` og `rate()` tager ét træk ad gangen og bruger kun en højere fase, når ingen lavere har et træk (4.1.1). `memory` er fase 2's sletninger og fase 3's kandidater.
   - Alle træk har `areas` (hintets niveau 2) og `cells` (niveau 3); sletninger har `eliminations` (niveau 4).
2. `js/hints.js` (ren logik): `findHint()` (F16, F18), tekster for de fire niveauer (`hintLine()`, `hintLines()`), markeringer på brættet (`hintMarks()`), og gennemgangens trin (`reviewSteps()`, `reviewLine()`, F19).
3. `js/board.js`: knappen Hint (under Gentag), hinttekst over kontrollerne, markeringer for område, felter og træk; hintet nulstilles ved enhver ændring af brættet (F17).
4. `js/review.js` og `#review` i `index.qmd`: gennemgangen vises, når opgaven er løst, med en læsbar kopi af brættet, Forrige/Næste/Start/Slut og piletaster.
5. `scripts/generate-puzzles.mjs`: mål 300 pr. fase, egen PRNG pr. fase (fase 1 uændret), fase 2 og 3 skæres ned, så langt det går, og beholdes kun i den ønskede fase. `data/puzzles.json` får p0301–p0900.
6. `css/board.css`: hintmarkeringer (prikket/dobbelt/fuld ramme) og gennemgangen, lyst og mørkt tema.
7. Tekst i `i18n/da.json`.
8. Tests: `tests/fixtures/ladder.json` med en fixture pr. række i 4.1.2 (og pr. tag), `tests/unit/ladder.test.mjs`, banktesten til 900 opgaver, `tests/browser/hints.spec.mjs`, layout og axe med hint og gennemgang.
9. Specs, roadmap, Decisions log, `questions.md`, `retro.md`, `CLAUDE.md` og README opdateres. PR, merge med squash, vent på `build-site.yml`.
