# Product requirements: Sudoku Ladder

Navn: **Sudoku Ladder**. Stigen er progressionen: hvert trin er en fase, og man går et trin op ad gangen (se 1.2). Status: klar til byggeri, november 2026.

Bygger på [sudoku-teknikker.md](sudoku-teknikker.md) (min metode a–g) og [sudoku-app-landskab.md](sudoku-app-landskab.md) (eksisterende apps og arkitekturer).

---

## 1. Mission

### 1.1 Hvorfor

Ingen eksisterende app understøtter min måde at løse sudoku på. Sudoku Exchange er den eneste med en dedikeret Snyder-tilstand, men den virker ikke offline og har ingen generator. WASudoku virker offline og forklarer teknikker, men har ingen Snyder-tilstand, og dens sværhedsgrader følger ikke min metode.

**Er metoden en begyndermetode?** Nej, rækkefølgen er den gængse blandt øvede løsere:
1. Scan uden noter.
2. Brug Snyder Notation, når scanningen går i stå.
3. Skift til fulde kandidater, når Snyder-noterne ikke giver nye træk.

Snyder Notation er udviklet af den tredobbelte verdensmester Thomas Snyder (VM 2007, 2008 og 2011) til konkurrenceløsning. Øvede løsere går videre end min metode på tre punkter:

| Øvede løsere … | Betydning for appen |
|---|---|
| skriver ofte Snyder-noter allerede under første scanning, for at spare en gennemgang | Appen skal også understøtte, at Snyder-noter skrives fra start, ikke kun i fase 2 |
| bruger teknikker ud over X-Wing på svære opgaver, fx Swordfish, wings og kæder. Kæder (fx XY-Chain) kræver fulde kandidater | Min metode har et loft ved X-Wing. Solveren skal kunne udvides med flere teknikker (se afsnit 9) |
| finder, at Snyder Notation giver mindre på tomme, meget svære opgaver, før der er placeret tal | Opgavebanken skal holde sig til opgaver, der kan løses med min metode |

**Hvor min tilgang giver reel værdi:** Apps vurderer typisk sværhed efter den sværeste teknik, en opgave kræver. Ingen af de apps, jeg har set, vurderer efter, hvor meget notation der skal til: ingen noter, Snyder eller fulde kandidater. Det er netop den skala, man lærer efter, og den er nyttig for alle, der vil løse med færre noter. Tankegangen hos en begynder er derfor ikke en svaghed her. Den er produktets kerne: en app, der træner den progression, som øvede løsere allerede følger.

*Kilder: [Thomas Snyder (Wikipedia)](https://en.wikipedia.org/wiki/Thomas_Snyder) · [Sudoku Bliss: Snyder Notation](https://sudokubliss.com/guides/snyder-notation) · [Sudoku Challenges: Snyder vs. fuld notation](https://blog.sudokuchallenges.com/learn-to-play/sudoku-techniques/snyder-notation-vs-full-notation-sudoku/) · [Minimal Sudoku: Snyder vs. fuld notation](https://www.minimal-sudoku.com/learn/snyder-vs-full-notation). Bemærk: Det er primært vejledninger fra sudoku-sider. Jeg har ikke fundet Snyders egen beskrivelse.*

### 1.2 Progression er ikke sværhedsgrad

Appen er bygget op om **progression**: de trin, man lærer i. Det er ikke det samme som **sværhedsgrad**, og forskellen er hele idéen med appen.

| | Sværhedsgrad (andre apps) | Progression (denne app) |
|---|---|---|
| **Spørgsmålet** | Hvilken er den sværeste teknik, opgaven kræver? | Hvor meget notation kræver opgaven med min metode? |
| **Skalaen** | Let → Medium → Svær → Ekspert | Fase 1: ingen noter → Fase 2: Snyder-noter → Fase 3: fulde kandidater |
| **Måler** | Opgaven | Den måde, jeg løser på |
| **Fortæller mig** | Om jeg kan klare opgaven | Hvad jeg træner, og hvad næste skridt er |

**Eksempel:** WASudoku kalder alle tre opgaver nedenfor "Medium", fordi de hver kræver én teknik fra samme niveau. Med min metode ligger de i tre forskellige faser:

| Opgaven kræver … | Sværhedsgrad (WASudoku) | Min fase | Hvorfor |
|---|---|---|---|
| et Pointing Pair | Medium | **Fase 1** | Jeg ser det som en "usynlig mur" uden at skrive noget, når muren bruges til at placere samme tal (metode a) |
| et Hidden Pair i en blok | Medium | **Fase 2** | Det dukker op, når to felter deler de samme to Snyder-noter (metode d). Et Hidden Pair i en række eller kolonne kan Snyder-noter ikke vise, så det er fase 3 (metode f) |
| et Naked Pair | Medium | **Fase 3** | Det kræver fulde kandidater i felterne (metode e) |

**Hvad det betyder i appen:**
- Opgaver vises og filtreres efter **fase**, ikke efter "let" og "svær". Teknikkerne vises som tags ved siden af.
- Hints følger **min rækkefølge** a→g. De foreslår altså mindst mulig notation først, ikke den teknik der teoretisk er nemmest.
- Statistikken viser, **hvor langt jeg kan komme med færre noter**, fx hvor stor en andel af fase 2-opgaverne jeg løste uden at skifte til fulde kandidater.
- Progressionen kan vokse med mig. Næste trin på stigen er at skrive Snyder-noter allerede under første scanning og at lære teknikker ud over X-Wing (afsnit 9).

### 1.3 Hvad appen er

En sudoku-app i browseren, der følger min metode i tre faser:
1. rent bræt (a–c)
2. Snyder Notation (d)
3. fulde noter (e–g)

Appen kører offline på iPhone og Mac, har ingen backend og bruger ingen konto.

### 1.4 Til hvem

Mig, som et personligt værktøj. Den publiceres som et offentligt site, som alle kan åbne, ligesom Economic Series Explorer.

### 1.5 Succes

- Jeg spiller dagligt i appen på iPhone i stedet for andre apps.
- Appen virker i flytilstand, efter den er åbnet én gang.
- Hver opgave i banken kan løses med teknikkerne a–g alene, uden gæt.
- Når jeg sidder fast, peger et hint på den næste teknik i min rækkefølge.
- Statistikken viser, at jeg over tid løser flere opgaver med mindre notation.

---

## 2. Scope

### 2.1 Med

- Klassisk 9×9-sudoku.
- En opgavebank sorteret efter fase (progression, se 1.2), med teknikkerne som tags.
- Tre noteformer: Pen, Snyder (hjørne) og Kandidater (center).
- Hints i min rækkefølge a→g, med gradvis mere hjælp.
- Offline-understøttelse, lokalt gemt fremskridt, eksport og import af fremskridt.
- Opgaver, der kan deles via link, og egne opgaver, der kan indtastes.

### 2.2 Uden for scope (nu)

- Varianter som Killer og Thermo.
- Teknikker ud over X-Wing, fx Swordfish, wings og kæder.
- Konti, synkronisering mellem enheder, ranglister.
- Native iOS-app.

### 2.3 Måske senere

Se [afsnit 9](#9-senere-udvidelser).

---

## 3. Brugerhistorier

| ID | Som spiller vil jeg … | så jeg … |
|---|---|---|
| U1 | vælge en opgave efter, hvilken fase den kræver | kan træne det, jeg vil |
| U2 | spille på et helt rent bræt uden noter | kan følge fase 1 |
| U3 | skrive Snyder-noter i hjørnerne og få besked, hvis en note bryder Snyder-reglen | holder disciplinen fra metode d |
| U4 | slå fulde kandidater til med ét tryk, når jeg går i fase 3 | ikke skal skrive dem selv |
| U5 | få et hint, der først nævner teknikken og først derefter felterne | selv kan finde løsningen |
| U6 | fremhæve alle forekomster af et tal | kan scanne hurtigt (metode a) |
| U7 | lukke appen midt i et spil og fortsætte senere, også uden net | ikke mister noget |
| U8 | se hvilke teknikker en løst opgave krævede, og hvor mange hints jeg brugte | kan følge min udvikling |
| U9 | dele en opgave som link | kan sende den til andre |

---

## 4. Funktionelle krav

### 4.1 Opgaver og progression

| ID | Krav |
|---|---|
| F1 | Appen leveres med en opgavebank (`data/puzzles.json`), som er genereret i forvejen af et Node-script og committet til repoet (se 6.1). |
| F2 | Hver opgave har præcis én løsning og kan løses med teknikkerne a–g alene. Opgaver, der kræver gæt eller andre teknikker, afvises af generator-scriptet. |
| F3 | Hver opgave får en **fase** efter, hvor meget notation den kræver med min metode (se [1.2](#12-progression-er-ikke-sværhedsgrad) og reglen i [4.1.1](#411-faseregel-besluttet)): **Fase 1** (a–c, singler og pointing/box-line), **Fase 2** (kræver et træk, som Snyder-noter gør synligt), **Fase 3** (kræver e, f eller g). |
| F4 | Hver opgave får også **tags** for de teknikker, solveren brugte, fx `x-wing`, `hidden-pair`. Solveren prøver teknikkerne i min rækkefølge a→g, så tags viser, hvad jeg ville bruge, ikke alle teknikker der teoretisk virker. Det gør træning muligt (U1). |
| F5 | Opgavevælgeren kan filtrere efter fase og teknik. |
| F6 | Egne opgaver kan indtastes eller indsættes. Appen tjekker, at der er præcis én løsning, og viser deres fase. Kan opgaven ikke løses med a–g, vises den som "uden for stigen". |

#### 4.1.1 Faseregel (besluttet)

Faserne defineres ud fra **hvad løseren kan huske**, ikke ud fra hvilken teknik der bruges. Det er det, notationen ændrer. Solveren efterligner min metode fase for fase, og **en opgaves fase er den laveste fase, der kan løse den færdig**.

**Fase 1: uden noter.** Solveren husker kun de placerede tal.
- Den scanner ét tal ad gangen (a). Mens den scanner tallet, må den bruge "usynlige mure" (pointing og box-line), men **kun for det tal, den scanner**. Murene glemmes, når den går videre til næste tal, sådan som man arbejder i hovedet.
- Den placerer Hidden Singles i blokke, rækker og kolonner (a, b).
- Den placerer Naked Singles ud fra de synlige tal (c).

**Fase 2: med Snyder-noter.** Går fase 1 i stå, skriver solveren Snyder-noter: alle tal med præcis 2 pladser i en blok, beregnet med murene fra fase 1. Noterne bliver stående og giver tre nye muligheder:
1. **Andre tal kan udelukkes.** Står 7's par andre steder i blokken, kan 7 ikke stå i dette felt. Det gør flere Naked Singles synlige, end tælling af synlige tal kan.
2. **Hidden Pair:** To felter i en blok deler de samme to noter. Så er felterne optaget, og andre tal kan ikke stå der (metode d).
3. **Stablede par:** To Snyder-par i de samme to kolonner i to blokke over hinanden gør, at tallet kan slettes i den tredje blok (huskeregel 3 under X-Wing). Det samme gælder rækker i blokke ved siden af hinanden.

Derefter kører fase 1 igen med denne viden. Noterne opdateres, når tal placeres. Det gentages, til opgaven er løst eller går helt i stå.

**Fase 3: med fulde kandidater.** Solveren skriver alle kandidater og bruger e, f og g, plus singler og pointing på kandidaterne. Kan den heller ikke løse opgaven her, afvises opgaven (F2).

**Gennembrud inden for en fase:** Solveren tæller, hvor mange gange den gik i stå og måtte bruge opgavens fase for at komme videre (`phase_breaks`). En fase 1-opgave har altid 0. En fase 2-opgave med ét Snyder-gennembrud ligger lavere på stigen end en med fem, og det vises fx som "Fase 2 · 1 gennembrud". Opgavevælgeren sorterer efter fase og derefter efter `phase_breaks`. Det giver flere trin på stigen uden at indføre "let" og "svær".

**Hvorfor netop denne regel:**
- **Den kan testes.** Hver fase er en algoritme, der enten løser opgaven eller går i stå. Der er ingen skøn.
- **Den passer til eksemplet i 1.2.** Pointing Pair havner i fase 1 (når muren placerer samme tal), Hidden Pair i fase 2 og Naked Pair i fase 3.
- **Den måler notation, ikke teknik.** Den samme teknik kan lande i forskellige faser, afhængigt af om den kan ses uden noter.

**Kalibrering (efter byggetrin 8, se 11.3):** Når hele appen er bygget, løser jeg 10–15 opgaver selv og noterer, hvornår jeg tog Snyder-noter og fulde kandidater i brug. Jeg sammenligner med solverens fase. Er vi uenige, justeres reglen. Den mest sandsynlige justering er, om murene i fase 1 må huskes på tværs af tal.

### 4.2 Bræt og noter

| ID | Krav |
|---|---|
| F7 | Tre noteformer: **Pen** (tal), **Snyder** (små tal i hjørnerne) og **Kandidater** (små tal i midten). Et felt kan have Snyder-noter for flere tal, fx 2 og 9 (metode d). Alle noteformer kan bruges når som helst. Fasen begrænser ikke værktøjerne, så Snyder-noter også kan skrives under første scanning. |
| F8 | **Snyder-tjek** (kan slås til og fra): en Snyder-note markeres, hvis tallet har mere end 2 mulige pladser i blokken. Har tallet kun 1 plads, markeres noten også, for så er det en Hidden Single, der kan placeres. |
| F9 | **Snyder-skub:** Når et tal placeres i det ene felt af et Snyder-par, kan appen fremhæve det andet felt (metode d, "skubber"). |
| F10 | **Udfyld kandidater** med ét tryk til fase 3. Snyder-noterne bevares. |
| F11 | Fremhævning af et valgt tal på hele brættet og af det valgte felts række, kolonne og blok. |
| F12 | Tæller over, hvor mange af hvert tal der mangler (1–9). |
| F13 | Fortryd/gentag for alle handlinger, også noter. |
| F14 | Styring med tastatur på Mac og touch på iPhone, med knapper store nok til tommelfingre. |
| F15 | Fejlvisning kan slås til og fra. Som standard er den slået fra, så fejl ikke vises med det samme. |

### 4.3 Hints

| ID | Krav |
|---|---|
| F16 | Hint-motoren søger teknikkerne **i min rækkefølge**: a → b → c → d → e → f → g. Metode d er en notationsform, ikke en teknik. Hintet for d foreslår derfor, hvilket tal der skal have Snyder-noter, og peger derefter på det mønster, noterne afslører. |
| F17 | Hints gives i fire niveauer: **1)** teknikkens navn og bogstav ("prøv b: næsten fulde områder") → **2)** området (række, kolonne eller blok) → **3)** felterne → **4)** placering eller sletning. |
| F18 | Hvis der står et forkert tal på brættet, peger hintet på det først. |
| F19 | **Gennemgang efter løsning:** Appen viser, hvilke teknikker opgaven krævede, trin for trin, og bladrer brættet frem og tilbage. |

### 4.4 Tilstand, deling og statistik

| ID | Krav |
|---|---|
| F20 | Spil, noter, tid, hints og de øvrige data, statistikken bruger (F23), gemmes løbende i browseren (localStorage). |
| F21 | **Eksport/import** af alt fremskridt som én JSON-fil. iOS kan slette lokalt gemte data fra sider, der ikke er brugt i længere tid. |
| F22 | En opgave kan deles som link, hvor opgaven ligger i URL'en (`?p=…`). Det kræver ingen server. |
| F23 | Statistik pr. opgave: tid, antal hints, hvilke hint-niveauer der blev brugt, og **hvilke noteformer der blev brugt** (ingen, Snyder, Kandidater). Statistik samlet: løste opgaver pr. fase og teknik, og andelen løst med mindre notation end fasen kræver, fx fase 2 uden Kandidater. |

---

## 5. Ikke-funktionelle krav

| ID | Område | Krav |
|---|---|---|
| N1 | Offline | En service worker gemmer hele appen og opgavebanken ved første besøg. Appen kan herefter åbnes i flytilstand. |
| N2 | Installérbar | Har et web-manifest, så den kan føjes til hjemmeskærmen på iPhone og til Dock på Mac. |
| N3 | Ingen backend | Kun statiske filer. Browseren henter kun appens egne filer. |
| N4 | Privatliv | Ingen cookies, ingen analytics, ingen tredjeparts-scripts eller -skrifttyper. |
| N5 | Størrelse | Appens egne filer inklusive opgavebank under 1 MB. Quartos runtime kommer oveni: omkring 2 MB i Economic Series Explorer (Bootstrap ca. 850 KB, OJS ca. 880 KB). Samlet under 3 MB, som caches én gang til offline. |
| N6 | Svartid | Et tryk opdaterer brættet med det samme. Et hint findes på under 100 ms på en iPhone. Det sikres med en test, der kræver under 20 ms pr. hint i `node --test` på fixtures. |
| N7 | Platforme | Safari på iPhone (seneste iOS) og Safari på Mac. Fungerer i stående og liggende format. |
| N8 | Tilgængelighed | Lyst og mørkt tema efter systemindstillingen. Tal og noter kan læses uden farve, så farve ikke bærer betydning alene. |
| N9 | Licens | Open source (MIT), som Economic Series Explorer. |
| N10 | Sprog | Brugerfladen er på dansk fra start. Al tekst ligger i én sprogfil pr. sprog (fx `i18n/da.json`), og ingen tekst står direkte i koden. Sproget vælges efter browserens indstilling med dansk som standard. Engelsk og tysk tilføjes senere ved kun at lægge en ny sprogfil til. Teknikkernes navne (Hidden Single, X-Wing osv.) er faste fagudtryk og oversættes ikke. |

---

## 6. Arkitektur

Samme fundament som Economic Series Explorer: statiske filer, alt beregnes i browseren, GitHub Pages, ren testbar logik.

```
Byggetid (Node, committes)                    Browser (iPhone / Mac)
──────────────────────────                    ──────────────────────
generate-puzzles.mjs (Node)                   index.html (Quarto + Observable)
  └─ bruger js/sudoku.js  ──► data/puzzles.json ──►  ├─ board.js   (spillebræt, egen tilstand)
     (generator + solver a–g)                        ├─ sudoku.js  (samme solver → hints)
                                                     ├─ sw.js      (service worker → offline)
                                                     └─ localStorage (fremskridt)
```

### 6.1 Byggesten

| Lag | Valg | Hvorfor |
|---|---|---|
| Sudoku-logik | `js/sudoku.js`: rene funktioner som `findHiddenSingle()`, `findPointing()`, `findNakedPair()`, `findXWing()`, `solve()`, `rate()` | Samme mønster som `js/series.js`. Kan testes uden browser |
| Opgavebank | `scripts/generate-puzzles.mjs` (Node) genererer opgaverne med et fast seed, så resultatet kan genskabes, og skriver `data/puzzles.json`, som committes. En test vurderer hele banken igen med `sudoku.js` og fejler, hvis en opgaves fase, tags eller løsning afviger | Samme mønster som `get_data.R` → `data/*.json`. Testen sikrer, at banken aldrig er uenig med solveren, når solveren ændres |
| Site | Quarto med Observable JS til opgavevælger, statistik og indstillinger | Kendt stack, intet JS-byggetrin |
| Spillebræt | `js/board.js`: én selvstændig komponent (DOM-element med egen tilstand), som indsættes på siden | Et spillebræt har for meget intern tilstand til Observables reaktive celler |
| Offline | `sw.js` + manifest, lagt i `resources` i `_quarto.yml`. Et lille `post-render`-script skriver listen over filer og et versionsnummer ind i `sw.js` efter `quarto render` | Quarto laver ingen service worker selv, og cachen skal versioneres pr. build (se risici) |
| Tests | `node --test` på faste opgaver i `tests/fixtures/` | Som i Economic Series Explorer |
| Hosting | GitHub Pages via `.github/workflows/build-site.yml`: ved push til `main` kører den `quarto render` og udgiver `_site` med `actions/deploy-pages` | Som i Economic Series Explorer |

### 6.2 Vigtige designvalg

- **Én solver, to steder.** Den samme `sudoku.js` vurderer opgaver ved byggetid og i tests og giver hints i browseren. Så kan vurdering og hints aldrig være uenige. Derfor bruges Node i CI i stedet for R, selv om mønstret er det samme som `get_data.R`. Med R skulle solveren skrives to gange.
- **Intet WebAssembly og intet webR.** JavaScript er hurtigt nok til 9×9, og det holder appen lille og hurtig at starte.
- **Ingen gæt i solveren.** Den kender kun teknikkerne a–g. En opgave, den ikke kan løse, kommer ikke med i banken.
- **Egen kode.** WASudoku og Sudoku Exchange er AGPL-licenseret og bruges kun som inspiration til adfærd. Ingen kode kopieres, så appen kan være MIT, ligesom Economic Series Explorer behandlede sin inspirationskilde.
- **Solveren modellerer det, mennesket kan huske**, ikke den teoretisk sværeste teknik. Se faseregel 4.1.1.
- **Tjek Quartos egne afhængigheder.** I Economic Series Explorers build henter temaet `cosmo` skriften Source Sans Pro fra Google Fonts, og OJS-runtimen har `cdn.jsdelivr.net` som kilde til npm-biblioteker. Begge dele bryder N1 (offline) og N4 (privatliv). Brug et tema uden eksterne skrifttyper, fx Quartos standardtema, eller fjern importen. Brug kun de biblioteker, Quarto selv leverer, og tjek netværksfanen for eksterne kald før hver release.

### 6.3 Datamodel (udkast)

```json
{
  "id": "p0001",
  "givens": "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
  "solution": "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
  "phase": 1,
  "phase_breaks": 0,
  "techniques": ["hidden-single"],
  "steps": 51
}
```

Eksemplet er kontrolleret med en prototype af fase 1-solveren (faseregel 4.1.1): opgaven løses med 51 Hidden Singles fra 30 givne tal, uden mure og uden Naked Singles. Løsningen er den samme som i `solution`.

---

## 7. Roadmap (byggetrin)

Byggetrinene er ikke det samme som løsningsfaserne. Hvert byggetrin efterlader et site, der virker, og hvert byggetrin har tests. Arbejdet foregår spec-first, som i Economic Series Explorer (`specs/`, `CLAUDE.md`, PR til `main`).

| Trin | Indhold | Færdig når |
|---|---|---|
| 1 | Skelet: repo, Quarto-site, GitHub Pages, `run-tests.sh`, spec-struktur (11.1), sprogfil `i18n/da.json` (N10) | Tom side er live, og tests kører |
| 2 | Bræt: `board.js` med Pen, valg, tastatur/touch, fortryd, fremhævning | En fast opgave kan spilles færdig |
| 3 | Solver fase 1 (a–c) + `rate()` og tests | Faste opgaver vurderes korrekt (kalibrering med ejeren sker efter byggetrin 8, se 11.3) |
| 4 | Opgavebank: generator-script med fast seed, `puzzles.json`, test der genvurderer banken, opgavevælger efter fase | Banken har mindst 300 fase 1-opgaver |
| 5 | Noter: Snyder, Kandidater, Snyder-tjek, Udfyld kandidater | U3 og U4 virker |
| 6 | Solver d–g, hints i fire niveauer, gennemgang efter løsning. Banken udvides med fase 2 og 3 | U5 virker for alle teknikker og banken har mindst 300 opgaver i hver fase |
| 7 | Offline og tilstand: service worker, manifest, localStorage, eksport/import | En automatisk test i en headless browser (fx Playwright) åbner appen med netværket slået fra, og spillet er bevaret. iPhone testes af ejeren (11.3) |
| 8 | Deling, egne opgaver, statistik | U8 og U9 virker |

---

## 8. Åbne spørgsmål

1. ~~**Hvornår tæller noget som fase 2?**~~ Besluttet: se [4.1.1 Faseregel](#411-faseregel-besluttet). Det, der er tilbage, er kalibreringen efter byggetrin 8 (11.3).
2. ~~**Skal Snyder-tjekket være streng?**~~ Besluttet: det markerer kun en note, der bryder reglen, og forhindrer den ikke (se [11](#11-beslutninger-til-autonom-kørsel)).
3. ~~**Hvor mange opgaver?**~~ Besluttet: 900 opgaver (300 pr. fase), og der kommer ingen generator i browseren endnu.
4. ~~**Repo og domæne.**~~ Besluttet: repo `sudoku-ladder`, site på `mortenlorenzen.github.io/sudoku-ladder`. Varemærker er ikke tjekket.
5. ~~**Sprog.**~~ Besluttet: dansk først, senere engelsk og tysk. Appen forberedes til flere sprog fra start (N10).

---

## 9. Senere udvidelser

- Generator i browseren, så der er uendeligt mange opgaver (samme `sudoku.js`).
- Flere teknikker: Swordfish, XY-Wing, Skyscraper.
- Daglig opgave (samme opgave for alle, valgt ud fra datoen, uden server).
- Synkronisering via en fil i iCloud Drive (eksport/import automatiseret).
- Varianter.
- Engelsk og tysk brugerflade (N10).

---

## 10. Risici

| Risiko | Konsekvens | Modtræk |
|---|---|---|
| iOS sletter lokalt gemte data | Fremskridt forsvinder | Eksport/import (F21). Vis en påmindelse, hvis der ikke er eksporteret længe |
| Service worker leverer en gammel version | Nye funktioner vises ikke | Versionér cachen pr. build, og vis "ny version – genindlæs" |
| Touch-styring på en lille skærm | Fejltryk, især i noteform | Store knapper, tydelig noteform-indikator, fortryd |
| Fasen passer ikke til min oplevelse af, hvor meget notation en opgave kræver | Progressionen føles forkert | Kalibrér fasereglen (4.1.1) efter byggetrin 8 på opgaver, jeg kender (11.3) |
| Snyder-tjek er for streng eller for løs | Irriterer i stedet for at hjælpe | Kan slås fra (F8) |

---

## 11. Beslutninger til autonom kørsel

Dette afsnit gør PRD'en til det eneste input for en Claude Code-session, der bygger appen uden at stille spørgsmål undervejs. Hvor afsnittet og resten af PRD'en er uenige, gælder dette afsnit. Henvisninger til Economic Series Explorer er baggrund: den bygger-session har ikke adgang til det repo, så alt, den skal bruge, står i denne PRD.

### 11.1 Besluttede valg

| Emne | Beslutning |
|---|---|
| Repo | `sudoku-ladder` på GitHub, offentligt, MIT-licens (N9) |
| Hosting | GitHub Pages fra `main` via `build-site.yml` |
| Sprog i appen | Dansk først. Al tekst i sprogfiler, så engelsk og tysk kan tilføjes senere (N10) |
| Sprog i projektet | Specs og `CLAUDE.md` på dansk. Kode, kommentarer og commit-beskeder på engelsk |
| Snyder-tjek (F8) | Markerer kun en note, der bryder reglen. Forhindrer den ikke |
| Opgavebank | 900 opgaver, 300 pr. fase. Ingen generator i browseren endnu |
| Quarto-tema | Quartos standardtema uden eksterne skrifttyper (se 6.2) |
| Arbejdsform | Spec-first. `specs/mission.md`, `specs/tech-stack.md` (med "Decisions log") og `specs/roadmap.md` skrives i byggetrin 1 ud fra denne PRD. Hvert byggetrin får en mappe `specs/ÅÅÅÅ-MM-DD-navn/` med `plan.md`, `requirements.md` og `validation.md`. Uafklarede ting skrives i `specs/questions.md`, og efter hvert byggetrin skrives én linje i `specs/retro.md`. `CLAUDE.md` beskriver testkommandoen `./run-tests.sh` og disse regler. Spec og kode ændres sammen |
| Branches og PR'er | Én branch og én PR pr. byggetrin. Sessionen merger selv sin PR (squash), når `./run-tests.sh` er grøn, og fortsætter med næste byggetrin. `main` er beskyttet mod direkte push |
| Fasereglen | Bygges som beskrevet i 4.1.1. Kalibreringen udskydes til efter byggetrin 8 (se 11.3) |

### 11.2 Hvornår sessionen må stoppe og spørge

Sessionen arbejder videre uden at spørge, så længe et valg kan træffes ud fra PRD'en. Den træffer selv tekniske valg, som PRD'en ikke nævner, og noterer dem i `specs/tech-stack.md` under "Decisions log". Den må kun stoppe, når:
1. et krav i PRD'en ikke kan lade sig gøre teknisk, eller to krav er i modstrid. Så vælger den den løsning, der bedst holder N1 (offline) og N4 (privatliv), noterer valget i `specs/questions.md` og fortsætter. Den stopper kun, hvis ingen løsning holder begge.
2. en handling kræver ejerens konto eller adgang, fx at slå GitHub Pages til eller ændre repo-indstillinger, som `gh` ikke har rettigheder til.

### 11.3 Det, ejeren gør bagefter

| Hvad | Hvornår |
|---|---|
| Kalibrering af fasereglen: løse 10–15 opgaver og sammenligne med solverens fase (4.1.1) | Efter byggetrin 8. Uenighed bliver en ny spec |
| Test på iPhone i flytilstand (N1, byggetrin 7) | Efter byggetrin 8. Sessionen tester offline i en headless browser (byggetrin 7) |
| Gennemgang af de mergede PR'er og `specs/questions.md` | Løbende eller til sidst |

### 11.4 Kørsel i et Claude Code-projekt

Appen bygges i et [Claude Code-projekt](https://code.claude.com/docs/en/claude-projects): en koordinerende samtale, der starter threads i skyen. Threads kører i auto mode og fortsætter, når Mac'en er lukket.

| Regel | Hvorfor |
|---|---|
| **Ét byggetrin ad gangen.** Koordinatoren starter én thread pr. byggetrin og starter først den næste, når den forriges PR er merget | Byggetrinene bygger på hinanden. Parallelle threads ville røre de samme filer og bruge limits hurtigere |
| **Kør `./run-tests.sh` eksplicit før hver PR**, og skriv resultatet i PR-beskrivelsen | Repoets `.claude/settings.json` (hooks, tilladelsesregler) bruges ikke i skyen, så en Stop-hook kører ikke testene |
| **Merge med squash, når testene er grønne** (11.1). Kan en thread ikke merge, fx fordi rettighederne mangler, bliver PR'en liggende under "Landing". Koordinatoren noterer det i `specs/questions.md` og venter på, at ejeren merger, før næste byggetrin starter | Dokumentationen beskriver ikke, at threads merger selv |
| **PRD'en, `sudoku-teknikker.md` og `sudoku-app-landskab.md` ligger i repoet** i `docs/` | Hver thread læser repoet. Det er ikke sikkert, at filer uploadet til projektet er de samme som dem i repoet |
| **Opsætningsscriptet i miljøet installerer Node og Quarto** (Project settings → Environment), hvis de mangler | Tests kræver Node, og `quarto render` kræver Quarto. Standardmiljøet kan nå de almindelige pakkeregistre |

**Ejerens opsætning før start:**
1. Opret repoet `sudoku-ladder` (offentligt, MIT), og læg `sudoku-app-prd.md`, `sudoku-teknikker.md` og `sudoku-app-landskab.md` i `docs/`. PRD'en linker til de to andre.
2. Installér Claude GitHub App på repoet. Det er ikke nok at forbinde GitHub med `/web-setup`.
3. Slå beskyttelse af `main` til, og slå GitHub Pages til med "GitHub Actions" som kilde.
4. Opret projektet med repoet som kontekst og målet "Byg Sudoku Ladder efter docs/sudoku-app-prd.md".
5. Skriv i Project settings → Memory: "PRD'en er eneste input. Følg afsnit 11. Ét byggetrin ad gangen. Kør `./run-tests.sh` før hver PR. Merge selv med squash, når testene er grønne."
