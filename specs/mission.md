# Mission

Uddrag af `docs/sudoku-app-prd.md` afsnit 1. PRD'en gælder, hvis de to er uenige.

## Hvorfor

Ingen eksisterende app understøtter metoden: scan uden noter, brug Snyder Notation når scanningen går i stå, og skift til fulde kandidater, når Snyder-noterne ikke giver nye træk. Andre apps vurderer sværhed efter den sværeste teknik. Sudoku Ladder vurderer efter, hvor meget notation en opgave kræver.

## Progression, ikke sværhedsgrad

Opgaver har en **fase**:

1. Fase 1: rent bræt (metode a–c)
2. Fase 2: Snyder Notation (metode d)
3. Fase 3: fulde kandidater (metode e–g)

Hints følger rækkefølgen a → g, så de foreslår mindst mulig notation først. Statistikken viser, hvor langt man kommer med færre noter.

## Hvad appen er

En sudoku-app i browseren, der kører offline på iPhone og Mac, uden backend og uden konto. Et personligt værktøj, udgivet som et offentligt site på `mortenlorenzen.github.io/sudoku-ladder/`.

## Succes

- Ejeren spiller dagligt i appen på iPhone.
- Appen virker i flytilstand, efter den er åbnet én gang (N1).
- Hver opgave i banken kan løses med a–g alene, uden gæt (F2).
- Et hint peger på den næste teknik i rækkefølgen (F16).
- Statistikken viser, at der over tid løses flere opgaver med mindre notation.
