# Tech stack

Uddrag af `docs/sudoku-app-prd.md` afsnit 6. PRD'en gælder, hvis de to er uenige.

| Lag | Valg |
|---|---|
| Sudoku-logik | `js/sudoku.js`: rene ES-modul-funktioner uden afhængigheder, brugt af både Node og browseren (byggetrin 3 og 6). Hints og gennemgangens tekst i `js/hints.js`, gennemgangens DOM i `js/review.js` (byggetrin 6) |
| Opgavebank | `scripts/generate-puzzles.mjs` med fast seed → `data/puzzles.json`, committet (byggetrin 4) |
| Site | Quarto 1.11.9, standardtema, Observable JS til vælger, statistik og indstillinger |
| Spillebræt | `js/board.js`, selvstændig DOM-komponent, med ren tilstand i `js/board-model.js` og tastatur i `js/keys.js` (byggetrin 2). Stil i `css/board.css` |
| Offline | `sw.js` + manifest, versioneret af et `post-render`-script (byggetrin 7) |
| Sprog | `i18n/da.json` og `i18n/en.json`, indlæst af `js/i18n.js`; sprogkontakten i `js/language.js` (N10) |
| Tests | `./run-tests.sh`: `node --test` + Playwright (WebKit) mod `_site` |
| CI | `.github/workflows/test.yml` (PR, check `test`) og `build-site.yml` (push til `main` → GitHub Pages) |
| Hosting | GitHub Pages med "GitHub Actions" som kilde, under `/sudoku-ladder/` |

## Decisions log

| Dato | Beslutning | Begrundelse |
|---|---|---|
| 2026-11-29 | Kun `index.qmd` renderes (`project.render` i `_quarto.yml`) | Ellers renderer Quarto også `docs/`, `specs/`, `README.md` og `CLAUDE.md` ind i sitet |
| 2026-11-29 | `website.search: false` | Appen har ingen sider at søge i. Det sparer en fil og et script |
| 2026-11-29 | Tekst sættes på siden via `data-i18n="nøgle"`, som `js/i18n.js` udfylder efter `navigator.languages` | Holder al tekst i `i18n/da.json` (N10), og nøglerne kan findes statisk af testen |
| 2026-11-29 | Testrunner til browsertests er `@playwright/test` med to WebKit-projekter: iPhone 13 og Desktop Safari | N7 kræver WebKit og iPhone-viewport; Mac-Safari dækkes af desktop-projektet |
| 2026-11-29 | `tests/serve.mjs`, en lille Node-server uden afhængigheder, serverer `_site` under `/sudoku-ladder/` | Tester de samme relative stier som på GitHub Pages |
| 2026-11-29 | axe-core tilføjes først i byggetrin 2, hvor N8 testes | Trin 1 har ingen tests, der bruger det |
| 2026-11-29 | `build-site.yml` kører hele `./run-tests.sh` (som også renderer) og udgiver derefter `_site` | Et site udgives aldrig uden grønne tests, og der renderes kun én gang |
| 2026-11-29 | Unit-tests ligger i `tests/unit/`, så `tests/fixtures/` kan bruges til data fra byggetrin 3 | Holder testkode og fixtures adskilt |
| 2026-11-29 | Brættets tilstand ligger i `js/board-model.js` og tastaturet i `js/keys.js`; `js/board.js` er kun DOM | Ren logik kan testes med `node --test` uden browser (samme idé som `sudoku.js`, PRD 6.1) |
| 2026-11-29 | Noter gemmes som 9-bit masker, og historikken som lister af feltændringer (før/efter) | Små, serialiserbare handlinger, som kan gemmes med spillet i trin 7 (F20) |
| 2026-11-29 | Cellerne er `<button>` med roving `tabindex` og et `aria-label`, der siger position og indhold | Tastatur og skærmlæser virker uden ekstra ARIA-gitterroller |
| 2026-11-29 | Notecifre og tællere tegnes med CSS `content: attr(data-n)`; `aria-label` bærer indholdet | Ellers afviger synlig tekst og tilgængeligt navn (WCAG 2.5.3, axe `label-content-name-mismatch`) |
| 2026-11-29 | Mørkt tema laves med CSS-variabler i `css/board.css`, som også sætter sidens baggrund og tekst i mørk tilstand | Quartos standardtema er kun lyst, og PRD 6.2 udelukker temaer med eksterne skrifttyper |
| 2026-11-29 | Skriftstørrelser i brættet bruger container-enheder (`cqw`) | Cifre skalerer med brættet fra 320 px og op; understøttet i Safari 16+ |
| 2026-11-29 | `axe-core` er udviklingsafhængighed og indsættes af testen med `addScriptTag` | Det kommer aldrig med i `_site` (N3/N4) |
| 2026-11-29 | Brættets kontrast måles også direkte i en browsertest | axe springer tekst i `aria-hidden` og genereret indhold over, så brættets tal ellers ikke blev tjekket |
| 2026-11-30 | Talknapperne står som en 3×3-blok (1–3, 4–6, 7–9) med Slet, Fortryd og Gentag i en fjerde kolonne | Ejerens ønske efter trin 2. PRD F14 fastlægger ikke placeringen. Knapperne bliver bredere end i den tidligere række på seks, og alle er stadig ≥ 44×44 |
| 2026-11-30 | Bræt i `sudoku.js` er et array med 81 tal (0 = tomt), og kandidater er 9-bit masker | Samme form som `board-model.js`, og hurtigt nok til N6 uden særlige datastrukturer |
| 2026-11-30 | Teknik-tabellen fra 4.1.2 ligger som data i `sudoku.js` (`TECHNIQUES`), også de rækker, der først bygges i trin 6 | Én tabel for solver, tags, hints og gennemgang (4.1.2) |
| 2026-11-30 | Et træk er et objekt med `kind`, `technique`, `letter`, `phase`, `cell`, `digit`, `unit` og `tags` | Hints (F17: område, felter, placering) og gennemgangen (F19) kan bygges på samme træk i trin 6 |
| 2026-11-30 | `countSolutions()` bruger backtracking med bitmasker og feltet med færrest muligheder først | Simpelt og hurtigt nok til generatoren i trin 4 |
| 2026-11-30 | Fixtures ligger i `tests/fixtures/phase1.json` med forventet vurdering og fordeling af træk på tags | Testen fanger også ændringer i, hvilke teknikker solveren vælger |
| 2026-11-30 | Generatoren bruger PRNG'en mulberry32 med `SEED = 20261130` og kalder kun `js/sudoku.js` | Samme seed giver tegn for tegn samme fil, hvilket en test tjekker. Ingen afhængigheder |
| 2026-11-30 | Generatoren fjerner tal ét ad gangen og beholder kun fjernelser, der bevarer én løsning og fase 1 | Hver opgave har den ønskede fase uden at kassere hele bræt, og det er hurtigt (ca. 6 s for 300) |
| 2026-11-30 | `data/puzzles.json` skrives med én opgave pr. linje | Læsbare diffs, når banken udvides i trin 6 |
| 2026-11-30 | Filter og sortering ligger i `js/bank.js` uden DOM, og vælgerens DOM i `js/picker.js` | Samme mønster som `board-model.js`/`board.js`: logikken testes med `node --test` |
| 2026-11-30 | Browsertesten for et tomt filterresultat leverer en lille bank med `page.route` | Alle opgaver i den rigtige bank har `hidden-single`, så intet filter giver 0 opgaver med den |
| 2026-11-30 | `createBoard()` får `load(puzzle)` og `onSolved` | Vælgeren kan skifte opgave uden at genskabe brættet, og app.js kan markere løste opgaver |
| 2026-11-30 | `snyderPlaces()` i `sudoku.js` beregner fase 2-pladserne (mure + tre udledninger) som et fikspunkt over 81 kandidatmasker | Snyder-tjekket (F8) skal bruge solverens fase 2, og samme funktion kan bære fase 2-trækkene i trin 6 (én solver, PRD 6.2) |
| 2026-11-30 | `board-model.js` importerer `candidatesOf()` og `snyderPlaces()` fra `sudoku.js` | Udfyld kandidater (F10) og Snyder-tjekket regner som solveren, så de aldrig er uenige |
| 2026-11-30 | Snyder-skubbet ligger i spillets tilstand (`game.push`), men ikke i historikken | Det er en midlertidig markering, ikke en ændring af brættet; fortryd og gentag fjerner det |
| 2026-11-30 | Snyder-tjekket beregnes ved hver `render()`, kun når der står Snyder-noter | Fikspunktet over 81 felter tager under et millisekund, så tryk forbliver synkrone (N6) |
| 2026-11-30 | Solveren husker fase 2-sletninger (`elim2`) og fase 3-kandidater (`cands`) i et `memory`-objekt; `findMove(grid, memory)` og `applyMove()` er fælles for `solve()`, hints og gennemgangen | Ét sted, der bestemmer trækkene (PRD 6.2), og hints kan starte med frisk hukommelse |
| 2026-11-30 | `snyderPlaces()` og fase 2-trækkene deler fikspunktet `phase2Places()`; uden udledningerne springes den box-line-mur over, som stablede par viser | Snyder-tjek og solver kan ikke være uenige, og række 6 bliver et træk (se `questions.md`) |
| 2026-11-30 | Et træk har `areas` og `cells` (hintets niveau 2 og 3), sletninger `eliminations` [{ cell, digits }], fase 2-træk `noteDigits` | Hint (F17) og gennemgang (F19) læser alt fra trækket |
| 2026-11-30 | Fase 3-finderne er eksporteret hver for sig (`findCandidateSingle`, `findCandidateWalls`, `findNakedSubset`, `findHiddenSubset`, `findXWing`) | De kan testes på håndlavede kandidater, som PRD 6.1 beskriver |
| 2026-11-30 | `js/hints.js` er ren logik (hint, tekster, markeringer, gennemgangens trin); `board.js` og `review.js` er DOM | Samme mønster som `board-model.js`/`board.js` |
| 2026-11-30 | Hintets tilstand (`{ hint, level }`) ligger i brættets tilstand og nulstilles, når en handling ændrer brættet (tal, note, slet, udfyld, fortryd, gentag) | F17: "nulstilles, når brættet ændres"; at vælge et felt eller skifte noteform ændrer ikke brættet |
| 2026-11-30 | Generatoren har en PRNG pr. fase (`seedOf()`), og fase 2 og 3 skæres helt ned | Fase 1 forbliver tegn for tegn som i trin 4, og fase 2/3 kræver få givne tal |
| 2026-11-30 | Fixtures for trin 6 ligger i `tests/fixtures/ladder.json` med opgave, bræt, brugerens kandidater og forventet hinttekst på fire niveauer | Én fil viser "færdig når" for hver række i 4.1.2 |
| 2026-11-30 | Tællerne på talknapperne tegnes med `.sl-count[data-n]::before`, og tæller-elementet udskiftes, når tallet ændres | Ejeren så ikke tælleren falde på sin enhed efter trin 6. Safari genberegner ikke altid `content: attr()`, når kun attributten ændres; et nyt element og en attributvælger tvinger det |
| 2026-11-30 | Håndskrift til Pen-tal er Patrick Hand (SIL OFL 1.1), uændret `latin`-woff2 fra Fontsource i `fonts/`, med licensen ved siden af | Fri licens, tydelige cifre ved feltstørrelse, 24 KB. Filen er ikke beskåret, så OFL's regler om ændrede versioner ikke er i spil. `@font-face` hentes først, når klassen `sl-handwriting` gør skriften i brug (N1, N4) |
| 2026-11-30 | Indstillinger gemmes nu i localStorage under `sudoku-ladder.settings.<navn>` via `js/settings.js`; foreløbig kun håndskrift | F20 kræver det; resten af tilstanden følger i trin 7 med samme modul. Klassen sættes på `<html>`, så gennemgangens bræt også følger |
| 2026-11-30 | Sprogfilen og opgavebanken hentes med `fetch(..., { cache: "no-cache" })` | Efter #12 viste ejerens browser den rå nøgle `board.settings.handwriting`: ny `board.js`, men en sprogfil fra cachen (GitHub Pages sender `max-age=600`). Med `no-cache` spørger browseren serveren hver gang og får et billigt 304, når filen er uændret. Trin 7's service worker skal holde kode og data i samme version |
| 2026-11-30 | Udfyld kandidater står i kolonne 3 under 9 med stiplet kant og dæmpet farve | Ejerens ønske: knappen er en hjælp til fase 3, ikke standarden. F10 fastlægger ikke placering eller størrelse |
| 2026-11-30 | Hvert spil gemmes under sin egen nøgle `sudoku-ladder.game.<id>`; løsninger samlet under `sudoku-ladder.results` | At gemme efter hver handling skriver kun ét spil, ikke alle |
| 2026-11-30 | Et gemt spil har tal som streng, noter som 81 masker og historikken som lister af `[felt, før-tal, før-Snyder, før-kandidater, efter-…]` | Kompakt JSON; samme før/efter-model som `board-model.js`, så fortryd virker efter genindlæsning |
| 2026-11-30 | Alt gemt tjekkes (`checkGame()`), før brættet får det; et spil, der ikke passer til bankens opgave, ignoreres | En gammel eller ødelagt nøgle må aldrig stoppe appen |
| 2026-11-30 | En løsning gemmes som et resultat (`solved_at`, `time_ms`, `hints`, `notation`) i en liste pr. opgave | Statistikken i trin 8 kan tælle pr. måned, og at spille en opgave igen sletter ikke den første løsning |
| 2026-11-30 | Lageret (`createStore()`) har en kopi i hukommelsen og sluger skrivefejl | I et privat vindue eller med fuldt lager virker appen stadig resten af besøget |
| 2026-11-30 | Import kræver "Erstat" i en boks på siden, ikke `confirm()`, og genindlæser siden bagefter | Testbart i Playwright, og alle dele starter fra de nye data |
| 2026-11-30 | `sw.js` cacher alle filer i `_site` (undtagen sig selv) under `sudoku-ladder-<version>`; versionen er en hash af alle filer | Kode, sprogfil og bank er altid fra samme build (jf. cache-fejlen efter #12) |
| 2026-11-30 | Installering henter med `cache: "reload"`, og en ny service worker venter, til spilleren trykker "Ny version – genindlæs" (`skipWaiting` på besked); ingen `clients.claim()` | Et besøg blander aldrig to versioner. Navigationer går alligevel gennem den aktive worker, så flytilstand virker fra andet besøg |
| 2026-11-30 | Service workeren slår sider og filer op med `ignoreSearch` | N1: `?p=…` virker offline |
| 2026-11-30 | `_quarto.yml` lister `/sw.js` og `/manifest.webmanifest` med `/` foran | Uden `/` kopierede Quarto også `node_modules/…/manifest.webmanifest` ind i `_site` |
| 2026-11-30 | Ikonerne tegnes af `scripts/make-icons.mjs` (egen PNG-koder med `zlib`) og committes | Ingen afhængigheder og ingen billedværktøjer; en trappe i en 3×3-blok |
| 2026-11-30 | Playwright blokerer service workere (`serviceWorkers: "block"`) undtagen i `offline.spec.mjs` | Ellers kunne en worker svare på forespørgsler, som en test selv leverer med `page.route` |
| 2026-11-30 | `tests/serve.mjs` eksporterer `serve(root, port)` | Testen af "Ny version" serverer sin egen kopi af sitet og ændrer `sw.js` |
| 2026-11-30 | Temaet styres af `data-theme` på `<html>`, sat af et lille inline-script i `head.html` (gemt valg, ellers `prefers-color-scheme`) og holdt opdateret af `js/theme.js` | Ét sæt mørke farver i CSS i stedet for to kopier, og et gemt mørkt tema blinker ikke lyst. Uden JavaScript er siden lys, men appen kræver JavaScript i forvejen |
| 2026-11-30 | Siden har sin egen top (`.sl-header` i en `{=html}`-blok), og Quartos `#title-block-header` skjules med CSS | Quarto flytter ellers den første `<h1>` ind i sin titelblok; `title` beholdes til `<title>` |
| 2026-11-30 | Fejringen ved løsning er emoji og CSS-animation (`js/celebrate.js`), 20 dyr med tekst i `i18n/da.json` | Nul bytes billeder og intet bibliotek (N5); respekterer `prefers-reduced-motion`. Står 12 s og lukkes ved tryk |
| 2026-12-03 | Opgavebogens titel og numre bruger systemets serif-skrifter (`Iowan Old Style`, Palatino, Georgia) | Giver bog-fornemmelsen uden at hente en skrifttype (N3, N5); Iowan Old Style findes på iPhone og Mac |
| 2026-12-03 | Teknikkernes billeder er SVG tegnet i browseren af `js/techniques.js` ud fra kompakte data i `js/technique-figures.js` (`"rc:d"`-tokens); faner og knapper er egne og følger WAI-ARIA | Nul billedfiler (N5), temaets farver virker i SVG (N8), tekst fra sprogfilen (N10), og dataene kan efterregnes i `node --test` |
| 2026-12-07 | Bøgerne står i `data/books.json` med en fil pr. bog i bankens format; `data/puzzles.json` er uændret og er bogen `ladder` | Flere bøger uden at røre banken, dens id'er og banktesten; en ny bog er en fil og en linje |
| 2026-12-07 | En bogs titel og beskrivelse står i `data/books.json` pr. sprog, ikke i `i18n/da.json` | Teksten følger bogen, så en bog kan tilføjes uden at ændre koden; profilernes navne står i sprogfilen, fordi de går igen på tværs af bøger |
| 2026-12-07 | Opgave-id'er er unikke på tværs af bøger (`checkBooks`) | Gemte spil, resultater og eksportfilen er nøglet på opgave-id; så virker de uændret for alle bøger |
| 2026-12-07 | Paperet til spillerne er en engelsk Markdown-side (`paper.qmd`, `lang: en`) med sin egen top; teksten står i dokumentet, ikke i `i18n/da.json` | Det er et dokument, ikke brugerflade (N10 gælder appens tekst), og det er kun på engelsk. Kun linket fra forsiden er brugerfladetekst og står i sprogfilen. Siden bruger ingen JavaScript; temaet sættes af `head.html` |
| 2026-12-07 | Følelsesmål og profilopskrifter ligger i `scripts/feel.mjs`, ikke i `js/` | De bruges kun, når bogen laves og testes; appen viser profilen, ikke målene |
| 2026-12-07 | Profilbogens id'er er `f01`–`f28` | Kort og unikt på tværs af bøger; `p` er bankens |
| 2026-12-08 | Biblioteksbøger hentes på "Hent" og gemmes i localStorage, ikke i service workerens cache | Ca. 8 KB pr. bog; overlever nye versioner af appen og kan testes uden service worker. `cacheList` udelader `data/library/` |
| 2026-12-08 | Tælling via GoatCounters count-endpoint (`sendBeacon`, ellers et billede), ingen `count.js` | Intet tredjeparts-script på siden; slået fra uden site-kode og ved DNT/GPC |
| 2026-12-08 | Biblioteksbøgernes id'er: ét bogstav pr. bog (`n r i s x a`) og to cifre | Kort og unikt på tværs af bøger; `p` er bankens og `f` profilbogens |
| 2026-12-11 | Sprogskift gemmer indstillingen `language` og genindlæser siden | Alle dele (bræt, bøger, bibliotek, teknikker) tegnes fra sprogfilen ved start; en genindlæsning er enklere og sikrere end at tegne alt om, og spillet gemmes allerede ved `pagehide` |
| 2026-12-11 | Links, der afhænger af sproget, får `data-i18n-href` med siden fra sprogfilen (`om.html`/`about.html`) | Om-siden er en artikel med en side pr. sprog, ikke tekst i sprogfilen |
