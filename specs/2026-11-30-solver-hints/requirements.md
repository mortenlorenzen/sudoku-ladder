# Byggetrin 6: Solver d–g, hints og gennemgang – krav

| ID | Krav (fra PRD) | Hvordan trin 6 opfylder det |
|---|---|---|
| F3 | Hver opgave får en fase (1, 2 eller 3): den laveste fase, hvis solver kan løse den færdig | `rate()` løser med fase 1 → 2 → 3 og giver fasen for det højeste træk. Fase 2- og 3-opgaver får `phase_breaks` (træk fra opgavens egen fase) og `steps` (placeringer og sletninger) |
| F4 | Tags for de teknikker, solveren brugte, i tabellens rækkefølge | Alle 14 tags fra 4.1.2. `techniques` sorteres efter `TAG_ORDER` |
| F16 | Hint-motoren bruger samme solver og rækkefølge; regner ud fra de placerede tal; en sletning, brugeren har lavet i sine kandidater, springes over; hint for d nævner først tallet, der skal have Snyder-noter | `findHint()` kalder `findMove()` med frisk hukommelse fra givne + Pen; `madeByUser()` springer over; niveau 1 for d: "Skriv Snyder-noter for …" |
| F17 | Fire niveauer: navn og bogstav → område (for X-Wing og stablede par to linjer eller blokke) → felterne → placeringen/sletningen. Nulstilles, når brættet ændres | Knappen Hint viser næste niveau; tekst pr. niveau og markeringer (prikket område, dobbelt ramme om felterne, fuld ramme om trækkets felter). Enhver ændring, fortryd eller gentag nulstiller |
| F18 | Et forkert Pen-tal peges ud først (uanset F15) | `findHint()` tjekker Pen-tal mod løsningen først; fire niveauer ender med "Slet X i rRkK" |
| F19 | Gennemgang efter løsning: solverens løsning fra de givne tal, trin for trin, med teknikkens navn og bogstav; brættet kan bladres frem og tilbage | `reviewSteps()` og `js/review.js`; fase 3-trin viser solverens kandidater |
| N6 (hint) | Under 20 ms pr. hint i `node --test` for hvert trin i løsningen af hver fixture | Test i `tests/unit/ladder.test.mjs` med og uden brugerens kandidater |
| F1/6.1/11.1 | Banken udvides med fase 2 og 3, 300 pr. fase; eksisterende id'er bevares | `data/puzzles.json` har 900 opgaver; p0001–p0300 er uændrede (testet) |

**Færdig når:** hver række i 4.1.2 har mindst én fixture, der viser tag, fase og hint på alle fire niveauer, og banken har 300 opgaver i hver fase.
