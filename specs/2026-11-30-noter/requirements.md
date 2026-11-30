# Byggetrin 5: Noter – krav

| ID | Krav (fra PRD) | Hvordan trin 5 opfylder det |
|---|---|---|
| F7 | Tre noteformer: Pen, Snyder (hjørner) og Kandidater (midten). Et felt kan have Snyder-noter for flere tal. Alle noteformer kan bruges når som helst | Noteformerne fandtes fra trin 2. Snyder-noter gemmes som maske, så et felt kan have flere; fasen begrænser intet |
| F8 | Snyder-tjek (til som standard, kan slås fra): en note for X markeres, hvis X ikke har præcis 2 mulige pladser i blokken, eller feltet ikke er en af dem. Pladserne beregnes som i solverens fase 2 ud fra de placerede tal alene. 1 plads = påmindelse om Hidden Single. Markerer kun | `snyderPlaces()` + `snyderMarks()`. Brud: fejlfarve + stiplet ramme + "bryder reglen" i feltets navn. Eneste plads: Pen-farve + fuld ramme + "har kun denne plads". Noten skrives altid |
| F9 | Snyder-skub: placeres X i det ene felt af brugerens eget Snyder-par for X, fremhæves det andet felt indtil næste handling | `game.push`, stiplet ramme om feltet og "skubbet af Snyder-par" i navnet. Næste ændring, fortryd eller gentag fjerner det |
| F10 | Udfyld kandidater med ét tryk: alle tomme felter får de kandidater, der ikke ses i række, kolonne og blok; eksisterende kandidater erstattes; Snyder-noter bevares; én handling i fortryd | `fillCandidates()` og knappen "Udfyld kandidater" |
| F10a | Automatisk oprydning: når X placeres med Pen, slettes X fra kandidaterne i række, kolonne og blok og fra Snyder-noterne i blokken, i samme handling | `input()` med Pen samler tallet og oprydningen i én handling |

**Færdig når:** hvert krav har en test af brættets tilstand.
