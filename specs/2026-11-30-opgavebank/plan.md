# Byggetrin 4: Opgavebank – plan

Kilde: PRD afsnit 7 (trin 4), 4.1 (F1, F2, F5), 4.1.1, 6.1, 6.3 og 11.

1. `scripts/generate-puzzles.mjs` (Node): genererer banken med et fast seed (`SEED = 20261130`, PRNG mulberry32).
   - Et tilfældigt, udfyldt bræt laves med backtracking og blandede cifre.
   - Tal fjernes i tilfældig rækkefølge. En fjernelse beholdes kun, hvis opgaven stadig har præcis én løsning (`countSolutions`) og stadig har fase 1 (`rate`). Der stoppes ved et tilfældigt mål for antal givne tal (22–34), så banken spænder over flere tags.
   - Eksemplet fra PRD 6.3 er `p0001`. Dubletter springes over.
   - Eksisterende opgaver bevares, og nye lægges til (6.1). Tidsgrænse 30 minutter; når den nås, gemmes det, der er fundet.
   - Skriver `data/puzzles.json`: et JSON-array sorteret efter `id`, én opgave pr. linje, med felterne fra 6.3.
2. `data/puzzles.json`: 300 fase 1-opgaver, committet. `data/` kommer med i `_site` (`resources` i `_quarto.yml`).
3. `js/bank.js`: `loadBank()`, `bankPhases()`, `bankTags()`, `filterPuzzles()`, `sortPuzzles()`, `pickerList()`. Ren logik uden DOM.
4. `js/picker.js`: opgavevælgeren som DOM-komponent: filterknapper for fase og tags, antal, liste over opgaver med fase og tags, løste opgaver markeret. `js/board.js` får `load(puzzle)` og `onSolved`. `js/app.js` henter banken og åbner den første opgave i vælgerens rækkefølge.
5. `js/demo-puzzle.js` fjernes: brættet og testene bruger bankens `p0001`, som er samme opgave.
6. Tests: `tests/unit/bank.test.mjs` (banktesten fra 6.1, generatoren og filter/sortering) og `tests/browser/picker.spec.mjs`. Layouttesten tjekker også vælgerens knapper (≥ 44×44).
7. Specs, roadmap, Decisions log, `questions.md`, `retro.md` og `CLAUDE.md` opdateres. PR, merge med squash, vent på `build-site.yml`.
