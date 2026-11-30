# Byggetrin 5: Noter – plan

Kilde: PRD afsnit 7 (trin 5), 4.2 (F7–F10a), 4.1.1 (fase 2) og 11.

1. `js/sudoku.js`: `snyderPlaces(grid)` giver de mulige pladser for hvert tal efter fase 2 i faseregel 4.1.1, ud fra de placerede tal alene: mure (pointing og box-line, som også dækker et Snyder-par på én linje) og de tre udledninger fra Snyder-noterne (udelukkelse, Hidden Pair i en blok, stablede par), gentaget til intet ændrer sig. Fase 2-trækkene selv kommer i trin 6 og bygger på funktionen.
2. `js/board-model.js`:
   - `snyderMarks(game)` (F8): pr. felt de Snyder-noter, der bryder reglen (`bad`), og dem, der står på tallets eneste plads (`single`).
   - `input()` med Pen (F9, F10a): læser først, om feltet er en del af brugerens eget Snyder-par for tallet (`game.push` = det andet felt), og rydder så tallet af kandidaterne i række, kolonne og blok og af Snyder-noterne i blokken, som én handling.
   - `fillCandidates(game)` (F10): alle tomme felter får kandidaterne fra de placerede tal; Snyder-noter bevares; én handling.
   - `game.push` nulstilles ved næste handling (ændring, fortryd, gentag).
3. `js/board.js`: knappen "Udfyld kandidater" under talblokken, afkrydsningsfeltet "Snyder-tjek" (slået til), klasser og `aria-label` for markeringer og skub.
4. `css/board.css`: Snyder-tjek med farve og ramme (stiplet for brud, fuld for Hidden Single), skub med stiplet ramme om feltet (N8).
5. Tekst i `i18n/da.json`.
6. Tests: unit-tests af brættets tilstand for hvert krav og af `snyderPlaces()`; Playwright-tests af det samme på brættet; axe og kontrast med de nye markeringer; layout med 16 knapper.
7. Specs, roadmap, Decisions log, `questions.md` og `retro.md` opdateres. PR, merge med squash, vent på `build-site.yml`.
