# Retro

Én linje pr. byggetrin.

- **Trin 1 (2026-11-29):** Skelettet kom på plads uden overraskelser; Quartos standardtema henter intet eksternt, og browsertesten for N3/N4 fanger både fremmede forespørgsler og cookies.
- **Trin 2 (2026-11-29):** Brættet blev bygget som ren model + tynd DOM-komponent; axe-core fandt et misforhold mellem synlig tekst og `aria-label`, men overså brættets tal, så kontrasten måles nu også direkte.
- **Trin 2, opfølgning (2026-11-30):** Talknapperne blev lavet om til en 3×3-blok efter ejerens første brug; PRD'en lod placeringen være åben.
- **Trin 3 (2026-11-30):** Fase 1-solveren gav eksemplet fra 6.3 præcis (51 Hidden Singles); den svære del var at give mur-singler de rigtige tags, og håndlavede stillinger fangede, at to box-line-mure kan virke i samme blok.
- **Trin 4 (2026-11-30):** Generatoren nåede 300 fase 1-opgaver på seks sekunder ved kun at beholde fjernelser, der bevarer entydighed og fase 1; at sigte efter færre givne tal var det, der gav tag-filteret noget at vise.
- **Trin 5 (2026-11-30):** Reglerne for noter blev ren logik i `board-model.js`; det svære var Snyder-tjekket, som skulle bruge fase 2-pladserne, så den del af fase 2 (`snyderPlaces()`) blev bygget nu og testet med Hidden Pair og stablede par fra rigtige og håndlavede stillinger.
- **Trin 6 (2026-11-30):** Fase 2 og 3 blev nye trin i samme `findMove()`, og hints og gennemgang læser de samme træk; overraskelsen var, at stablede par altid dækkes af en box-line-mur, så den mur måtte overlades til stablede par, før række 6 kunne blive et træk.
- **Opfølgning, faser og metoder (2026-11-30):** Introen nævner nu Fase 1–3, og opgavevælgeren forklarer de tre metoder kort; det svære var at sige Snyder-reglen og skubbet i to sætninger uden fagord.
- **Opfølgning 2 (2026-11-30):** Bogstaverne a–g blev fjernet fra metodeforklaringen, fordi spilleren ikke kender dem; i stedet nævner hver fase sin noteform.
- **Opfølgning, håndskrift (2026-11-30):** Pen-tal kan vises med Patrick Hand fra sitets egen mappe; det svære var at holde N8, så givne tal stadig adskilles ved vægt og form, og at skriften kun hentes, når valget er slået til.
- **Opfølgning, cache (2026-11-30):** En ny tekstnøgle viste sig som rå nøgle hos ejeren, fordi sprogfilen kom fra cachen; sprogfil og bank revalideres nu ved hver indlæsning.
- **Opfølgning, Udfyld kandidater (2026-11-30):** Knappen blev en lille, stille knap under 9 i stedet for en bred række; PRD'en gjorde det let at sige nej til en til/fra-tilstand, fordi F10 er en engangshandling.
- **Opfølgning, forsidens tekst (2026-11-30):** Teksten står nu i spillets rækkefølge: én sætning over brættet, noteformer under, så opgaver og en forklaring af filtrene; det svære var at gøre forklaringen kort nok uden at miste Snyder-reglen, så den lange version kom bag "Læs mere".
- **Opfølgning 2, forsidens tekst (2026-11-30):** Hver teknikknap har fået en forklaring på én sætning, og footeren har kun copyright; det svære var at forklare X-Wing og stablede Snyder-par i én sætning, så X-Wing fik to.
- **Opfølgning 3, forsidens tekst (2026-11-30):** Et "Om"-afsnit med privatliv og en sammenfoldet teknik-note; det svære var at love kun det, testene holder, så offline venter til trin 7.
- **Trin 7 (2026-11-30):** Spil, historik og indstillinger gemmes nu, og appen virker offline med "Ny version – genindlæs"; overraskelsen var, at Quarto kopierede en `manifest.webmanifest` fra `node_modules` ind i sitet, indtil stien fik `/` foran.
- **Opfølgning, forsidens top (2026-11-30):** Logo, kort værdisætning, temakontakt og et tilfældigt dyr ved løsning; overraskelsen var, at Quarto flytter den første `<h1>` op i sin egen titelblok, så titelblokken skjules nu med CSS.
- **Opfølgning, fejringen (2026-11-30):** Dyret står nu 12 sekunder og lukkes med et tryk; ejeren syntes, 4,5 sekunder var for hurtigt. Samtidig er forklaringen af faser og teknikker foldet sammen, så forsiden er kortere.
- **Opfølgning, teknik-tekster (2026-12-01):** Faser og teknikker forklares nu i hele sætninger med små eksempler, og Udfyld kandidater siger, hvornår den bruges, og hvordan den fortrydes; det svære var at gøre Pointing og Box-Line konkrete uden et billede.
- **Opfølgning, Om Sudoku (2026-12-01):** Tre lukkede bokse forklarer spillet, og noteformernes tekst er kortere; det svære var at holde reglerne på tre sætninger.
- **Opfølgning, færre gentagelser (2026-12-01):** Noteformer og faser forklares nu ét sted, og "Om Sudoku" er mere levende; det svære var at holde de tre korte linjer forståelige, når de skulle bære både fase og noteform.
- **Opfølgning, opgavebogen (2026-12-03):** Opgaverne står nu i en bog med papir, ryg og bogmærke, små filterknapper, status-filtre og dato på løste opgaver; det svære var at få filtrene under en halv skærm uden at gøre listens rækker for små at ramme.
- **Opfølgning, teknikker som billeder (2026-12-03):** Hver teknik vises nu med 1–3 små SVG-brætter under faner pr. fase; det svære var at finde eksempler, der er rigtige og samtidig små nok til en telefon, og det løste en test, der efterregner hvert billede.
- **Opfølgning, gennemgang som liste (2026-12-03):** En løst opgave åbner nu løst med gennemgangen og "Spil forfra", og gennemgangen har en liste over alle trin med piller pr. teknik; det svære var at holde listen og brættet på én telefonskærm, så et valgt trin kan ses uden at rulle.
- **Bog om sudoku-generering (2026-12-04):** En bog på engelsk i `docs/book/` med teori, metoder og målinger af egen generator; det svære var at måle "feel", og løsningen blev åbne singler pr. trin og placeringen af gennembrud, som viste, at fase 2 og 3 har samme rytme med det svære tidligt.
- **Flere opgavebøger (2026-12-07):** Appen kan nu have flere bøger med bogknapper, og en bog kan have spillerprofiler med filter og forklaring; det svære var at holde gemt fremskridt uændret, og løsningen blev unikke opgave-id'er på tværs af bøger.
- **Paper til spillerne (2026-12-07):** Et kort engelsk paper, "Sudokus that feel good", ligger nu som `paper.html` i appen med de seks profiler fra bogen; det svære var at fortælle, hvordan opgaverne vælges, uden at røbe opskrifterne.
