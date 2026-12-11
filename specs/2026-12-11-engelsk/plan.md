# Engelsk version – plan

Ejeren (2026-12-11): "kan vi lave en engelsk version nu? hvor man i appen vælger sprog." PRD'en forbereder det i N10: én sprogfil pr. sprog, sproget vælges efter browseren, dansk som standard, og teknikkernes navne oversættes ikke.

1. `i18n/en.json` med de samme nøgler som `i18n/da.json`. Teknikkernes navne er de samme; de danske beskrivende navne ("Næsten fulde områder", "Stablede Snyder-par") oversættes.
2. `js/i18n.js` kender `da` og `en`. `applyTranslations` sætter også `href` fra `data-i18n-href`, så "Om" og footerens link peger på Om-siden på det valgte sprog.
3. `js/language.js`: sprogkontakt i toppen mellem "Om" og temakontakten. Den viser det andet sprogs korte navn ("EN" på dansk, "DA" på engelsk) med en forklaring som tooltip. Valget gemmes som indstillingen `language` og siden genindlæses, så alt tegnes igen på det nye sprog; spillet gemmes som altid ved `pagehide`.
4. Sproget er det gemte valg, ellers browserens første sprog, vi har en fil til, ellers dansk.
5. `about.qmd` (engelsk, `lang: en`) er Om-siden på engelsk med samme afsnit og rækkefølge som `om.qmd`; de to sider linker til hinanden i bylinjen. Afsnittet om appen nævner sprogvalget.
6. Bøgernes titler og beskrivelser har allerede `en` i `data/books.json` og `data/library.json`; en test sikrer, at det bliver ved.
7. Toppen skal stadig stå på én linje fra 320 px med et ekstra element: op til 640 px er navn og knapper mindre; bliver systemets skrift bredere end ventet, rykker knapperne ned på deres egen linje i stedet for at løbe ud over siden, under 390 px står navnet uden logo, og under 360 px står logoet for navnet (navnet er der stadig for skærmlæsere).
8. Playwright kører med `locale: "da-DK"`, så de eksisterende tests er på dansk; `tests/browser/language.spec.mjs` tester engelsk.
