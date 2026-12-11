# Engelsk version – krav

- E1: `i18n/en.json` har præcis de samme nøgler og pladsholdere som `i18n/da.json`; teknikkernes faste navne er ens (N10).
- E2: En browser på engelsk får appen på engelsk (`<html lang="en">`), med "About", bøgernes engelske titler og links til `about.html`. Andre sprog end dansk og engelsk giver dansk.
- E3: Sprogkontakten i toppen viser "EN" på dansk og "DA" på engelsk, skifter sprog og huskes efter genindlæsning. Et spil i gang overlever skiftet.
- E4: `about.html` er på engelsk med profilerne først og `#profiles`; `om.html` og `about.html` linker til hinanden.
- E5: Toppen passer i begge sprog fra 320 px uden at løbe ud over siden eller overlappe; med almindelige systemskrifter på én linje, ellers rykker knapperne ned højrestillet. Knapperne er mindst 44 px høje (N7, F14).
- E6: Alle bøger og biblioteksbøger har engelsk titel, beskrivelse og kort tekst med samme pladsholdere.
- N3, N4: Privatlivstesten kører også på `about.html`. N8: axe uden fejl på `about.html` og på forsiden i begge temaer.
