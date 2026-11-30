# Byggetrin 3: Solver fase 1 – validering

Alle tests ligger i `tests/unit/sudoku.test.mjs` og kører med `node --test`. Fixtures ligger i `tests/fixtures/phase1.json`.

| Krav | Test |
|---|---|
| Færdig når | Hver fixture vurderes med præcis den forventede `phase`, `phase_breaks`, `techniques`, `steps`, `solution` og fordeling af træk på tags. Eksemplet fra 6.3 giver præcis datamodellens værdier (fase 1, `["hidden-single"]`, 51 trin) og samme løsning som brættets faste opgave |
| F2 | Hver fixture har `countSolutions() = 1`, og dens løsning er et gyldigt, udfyldt bræt. Tomt bræt giver 2 (standardgrænse), 5 med `limit = 5` og 1 med `limit = 1`. Givne tal med to ens cifre og givne tal uden mulighed i et felt giver 0. Et løst bræt, hvor et byttebart rektangel er fjernet, giver 2. `solve()` stopper uden at gætte på fixturen, som fase 1 ikke kan løse |
| F3 (fase 1) | Syv fixtures har fase 1 og `phase_breaks: 0`. Én fixture med én løsning har `phase: null`, fordi fase 1 går i stå efter 13 Hidden Singles. Et tomt bræt har `phase: null` |
| F4 (fase 1), a | Håndlavede stillinger: en Hidden Single uden mure; en, der kun findes med en pointing-mur (tag `pointing`); en, der kun findes med to box-line-mure (tag `box-line`). Uden mure findes ingen af de to sidste. En fixture har en single, der kræver begge slags mure. At finde et træk ændrer ikke brættet, og fase 1 har kun placeringer |
| F4 (fase 1), b | En Naked Single i en række med 2 tomme felter findes af b. Et felt, der ser 1–8, men hvis områder alle har over 3 tomme felter, findes ikke af b, men af c |
| F4 (fase 1), c | Naked Singles bruger ikke mure: et felt, som en mur har fjernet 1 fra, har stadig 1 som kandidat |
| 4.1.2 | Tabellen har 11 rækker i rækkefølge, og tags står i tabellens rækkefølge. a kommer før b: et sidste tomt felt i en række tagges `hidden-single` |
| 4.1.1 | Hver placering i hver løst fixture stemmer med løsningen, og `steps` er antal tomme felter |

Fixtures blev fundet ved at generere tilfældige entydige opgaver og vurdere dem med solveren; de er ikke regnet uafhængigt. To af dem er tjekket i hånden: eksemplet fra 6.3 (prototypen i PRD'en) og fixturen `pointing`, hvor 7 i blok 2 kun findes med pointing fra blok 8 og blok 1, som noten i fixturen beskriver.

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
