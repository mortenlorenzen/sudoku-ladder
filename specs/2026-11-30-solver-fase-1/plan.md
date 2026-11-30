# Byggetrin 3: Solver fase 1 – plan

Kilde: PRD afsnit 7 (trin 3), 4.1 (F2–F4), 4.1.1, 4.1.2, 6.1–6.3 og 11.

1. `js/sudoku.js`: ES-modul uden afhængigheder, som både Node og browseren kan importere.
   - Teknik-tabellen fra 4.1.2 som data (`TECHNIQUES`, `TAG_ORDER`), så solver, tags og senere hints bruger én tabel.
   - Geometri (felter, rækker, kolonner, blokke) og `parseGrid()`/`gridToString()`.
   - Fase 1 efter 4.1.1: `findHiddenSingle()` (a, uden mure først, derefter med mure for samme tal), `findNearFullSingle()` (b) og `findNakedSingle()` (c). Murene (pointing og box-line) beregnes pr. tal, gentaget, og glemmes igen.
   - `findMove()`, `solve()` og `rate()`: ét træk ad gangen, altid det første i rækkefølgen. `rate()` giver `solution`, `phase`, `phase_breaks`, `techniques`, `steps` og trækkene.
   - `countSolutions(givens, limit = 2)`: brute force, adskilt fra solveren (F2).
2. `tests/fixtures/phase1.json`: eksemplet fra 6.3 og opgaver, der hver især kræver b, c, pointing, box-line og begge mure, samt én opgave, som fase 1 ikke kan løse.
3. `tests/unit/sudoku.test.mjs`: håndlavede stillinger for hver teknik, fixtures gennem `rate()`, og `countSolutions()` med 0, 1 og 2 løsninger.
4. Specs, roadmap, Decisions log, `questions.md`, `retro.md` og `CLAUDE.md` opdateres. PR, merge med squash, vent på `build-site.yml`.

Sitet ændres ikke synligt i dette trin. `js/sudoku.js` kommer med i `_site` (mappen `js/` er en ressource), og brættet bruger det fra trin 4 og 6.
