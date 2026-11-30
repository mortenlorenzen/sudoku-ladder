# Byggetrin 3: Solver fase 1 – krav

| ID | Krav (fra PRD) | Hvordan trin 3 opfylder det |
|---|---|---|
| F2 | Præcis én løsning, tjekket med en separat brute force-funktion `countSolutions(givens, limit = 2)`, som aldrig bruges til fase, tags eller hints | `countSolutions()` i `js/sudoku.js` tæller med backtracking (feltet med færrest muligheder først) og stopper ved `limit`. Givne tal, der gentager et ciffer, giver 0. Solveren kalder den aldrig, og `solve()` stopper i stedet for at gætte |
| F3 (fase 1) | Fasen er den laveste fase, hvis solver kan løse opgaven færdig. Fase 1 husker kun de placerede tal, scanner ét tal ad gangen med mure for netop det tal og placerer Hidden og Naked Singles (4.1.1) | `rate()` giver `phase: 1`, når fase 1 løser opgaven, og `phase_breaks: 0`. Går fase 1 i stå, giver den `phase: null` og `solution: null`; fase 2 og 3 kommer i trin 6 |
| F4 (fase 1) | Tags for de teknikker, solveren brugte, i rækkefølgen fra 4.1.2. En Hidden Single, der kun findes med en mur, får også `pointing` eller `box-line` | Hvert træk har `tags`. `techniques` er de brugte tags i tabellens rækkefølge. En mur husker sine egne typer og typerne bag de mure, den byggede på, så en single får præcis de murtyper, der fjernede tallet fra de andre felter i området |
| 4.1.1 (`steps`) | Antal træk i løsningen, placeringer og sletninger | `steps` = antal træk. I fase 1 er alle træk placeringer, så `steps` = antal tomme felter |
| 4.1.2 | Én tabel med rækkefølge, tag, bogstav, fase og træk | `TECHNIQUES` har alle 11 rækker. `findMove()` prøver a → b → c |

Afgrænsning: Snyder-noter (d), fulde kandidater (e–g), hints og opgavebanken hører til trin 4 og 6.

**Færdig når:** fixtures med kendt fase, tags og `steps` vurderes korrekt, herunder eksemplet i 6.3.
