# Roadmap

Fra `docs/sudoku-app-prd.md` afsnit 7. "Færdig når" betyder altid: kravene har tests i trinnets `validation.md`, `./run-tests.sh` er grøn, og sitet er udgivet fra `main`.

| Trin | Indhold | Krav | Færdig når | Status |
|---|---|---|---|---|
| 1 | Skelet: Quarto-site, `test.yml`, `build-site.yml`, `run-tests.sh`, `package.json`, specs, `CLAUDE.md`, `i18n/da.json` | N3, N4, N9, N10 | Siden er live på GitHub Pages, og browsertesten for N3/N4 kører i CI | Færdig |
| 2 | Bræt: `board.js` med Pen, valg, tastatur/touch, fortryd, fremhævning, tæller, fejlvisning, tema | F11–F15, N6 (tryk), N7, N8 | En fast opgave kan spilles færdig med tastatur og touch i Playwright | Færdig |
| 3 | Solver fase 1 (a–c), `rate()`, `countSolutions()` og tests | F2, F3 (fase 1), F4 (fase 1) | Fixtures med kendt fase, tags og `steps` vurderes korrekt, herunder eksemplet i PRD 6.3 | Færdig |
| 4 | Opgavebank: generator, `puzzles.json`, banktest, opgavevælger | F1, F5 | Banken har præcis 300 fase 1-opgaver, og banktesten er grøn | Færdig |
| 5 | Noter: Snyder, Kandidater, Snyder-tjek, Snyder-skub, Udfyld kandidater, oprydning | F7–F10a | Hvert krav har en test af brættets tilstand | Færdig |
| 6 | Solver d–g, hints i fire niveauer, gennemgang. Banken udvides med fase 2 og 3 | F3, F4, F16–F19, N6 (hint) | Hver række i 4.1.2 har en fixture med tag, fase og hint på fire niveauer; 300 opgaver pr. fase (eller færre efter 6.1) | Færdig |
| 7 | Offline og tilstand: service worker, manifest, localStorage, eksport/import, "ny version" | F20, F21, N1, N2, N5 | Playwright spiller, går offline, genindlæser og finder spillet bevaret | Færdig |
| 8 | Deling, egne opgaver, statistik | F6, F22, F23 | `?p=`-link virker offline; egen opgave med 0 eller 2 løsninger afvises; statistikken er rigtig for kendte gemte spil | Udskudt |

Trin 8 er bevidst udskudt (december 2026). Fokus er nu opgaver, der føles gode at spille og er målrettet forskellige spillerprofiler. Se status i `README.md`.

## Ny struktur (UI/UX-review, 2026-12-08)

Ejeren bad om et review af designet med "low-distraction" som mål. Ejerens valg: 900-bogen må gå, medmindre noget værdifuldt mistes; paperet bliver dansk; profilerne for de nye bøger vælges af Claude. Otte små trin, én PR hver:

| Trin | Indhold | Status |
|---|---|---|
| R1 | Ryd forsiden: tagline ind i hjælpen, Hjælp samlet og foldet, "Om"-knap i toppen | Færdig |
| R2 | "Start forfra" i opgavelinjen, kan fortrydes | Færdig |
| R3 | Biblioteket som kompakt liste, bøger med samme profil sammen, uden "Kopiér link" | Færdig |
| R4 | "Mine bøger" som reol med omslag og fremdrift, filtre kun i øvebogen | Færdig |
| R5 | "Læg tilbage i Biblioteket" (arkivér en hentet bog) | Færdig |
| R6 | 900-bogen bliver "Øvebogen" i Biblioteket, "Find din profil" bliver standardbog | Færdig |
| R7 | Om-siden på dansk: paperet i ny rækkefølge med Om Sudoku og Om Sudoku Ladder | Færdig |
| R8 | Seks nye bøger, én mere pr. profil | Færdig |
| R9 | Ejerens forslag: fase og status på alle bøger, ingen fold i "Noteformer og faser" og "Teknikken bag" | Færdig |
| R10 | Fase- og statusfilter i alle bøger, teknikfiltre kun i Øvebogen | Færdig |

## Engelsk version (2026-12-11)

Ejerens ønske: appen på engelsk med sprogvalg i appen. Ét trin: `i18n/en.json`, sprogkontakt i toppen, `about.html`. Se `specs/2026-12-11-engelsk/`. Status: færdig.
