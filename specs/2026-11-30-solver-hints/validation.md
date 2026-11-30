# Byggetrin 6: Solver d–g, hints og gennemgang – validering

| Krav | Test | Fil |
|---|---|---|
| 4.1.2 (alle rækker) | 16 fixtures: hver række 1–11 og hvert af de 14 tags har en opgave, hvis vurdering har tagget og fasen, og et bræt, hvor hintet er teknikken, med teksten på alle fire niveauer | `tests/fixtures/ladder.json`, `tests/unit/ladder.test.mjs` |
| F3, F4 | Fixtures vurderes med fase, `phase_breaks`, tags, `steps` og løsning; en opgave uden for stigen giver `phase: null` | `tests/unit/ladder.test.mjs`, `tests/unit/sudoku.test.mjs` |
| 4.1.1 | En højere fase bruges kun, når lavere faser intet træk har; `phase_breaks` tæller træk fra opgavens fase; hvert træk er sundt (placeringer passer med løsningen, sletninger fjerner aldrig løsningens tal); fase 2-sletninger passer med Snyder-tjekkets pladser | `tests/unit/ladder.test.mjs` |
| Række 7–11 | Håndlavede kandidater: candidate single (a før c), pointing, box-line, Naked Pair/Triple, Hidden Pair/Triple, X-Wing og rækkefølgen mellem dem | `tests/unit/ladder.test.mjs` |
| F16 | Hint fra de placerede tal; tomme kandidater tæller ikke som sletninger; en X-Wing, brugeren har lavet, springes over; uden for stigen siger hintet det | `tests/unit/ladder.test.mjs`, `tests/browser/hints.spec.mjs` |
| F17 | Niveau 1–4 med tekst og markeringer; bliver på niveau 4; at vælge et felt nulstiller ikke; et nyt tal nulstiller; næste hint starter på niveau 1 | `tests/browser/hints.spec.mjs` |
| F18 | Forkert Pen-tal først, også med "Vis fejl" slået fra, på alle fire niveauer | `tests/unit/ladder.test.mjs`, `tests/browser/hints.spec.mjs` |
| F19 | Gennemgangen starter ved de givne tal og slutter ved løsningen; hvert trin har navn og bogstav; frem, tilbage, start, slut og piletaster; fase 3-trin viser kandidater og sletninger; en ny opgave skjuler gennemgangen | `tests/unit/ladder.test.mjs`, `tests/browser/hints.spec.mjs` |
| N6 (hint) | Hvert hint under 20 ms for hvert trin i hver fixtures løsning | `tests/unit/ladder.test.mjs` |
| F1, 6.1 | 900 opgaver, 300 pr. fase, fase 1 først; p0001–p0300 er linjerne fra trin 4; alle tags findes i banken; generatoren giver samme første opgaver i hver fase; banktesten vurderer alle 900 igen | `tests/unit/bank.test.mjs` |
| F5 | Vælgeren viser 900 opgaver, filtrerer fase 2 og 3 og deres tags | `tests/browser/picker.spec.mjs` |
| N8 | axe og direkte kontrast med hint på niveau 4 og med gennemgangen åben, lyst og mørkt tema; hintmarkeringer har forskellig rammeform | `tests/browser/a11y.spec.mjs`, `tests/browser/hints.spec.mjs` |
| F14, N7 | 17 knapper ≥ 44×44 (ny: Hint under Gentag); gennemgangens knapper ≥ 44×44 og ingen vandret rulning ved 320 px | `tests/browser/layout.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
