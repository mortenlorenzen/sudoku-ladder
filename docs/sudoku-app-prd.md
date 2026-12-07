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

Det første og det sidste punkt vurderer jeg selv efter byggeriet (11.3). De tre midterste er krav med automatiske tests (N1, F2, F16).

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
| F2 | Hver opgave har præcis én løsning og kan løses med teknikkerne a–g alene. Opgaver, der kræver gæt eller andre teknikker, afvises af generator-scriptet. Entydigheden tjekkes med en separat brute force-funktion `countSolutions(givens, limit = 2)`. Den bruges kun til at tælle løsninger (generator, F6, F18) og aldrig til fase, tags eller hints, så "ingen gæt i solveren" (6.2) gælder stadig. |
| F3 | Hver opgave får en **fase** (1, 2 eller 3) efter reglen i [4.1.1](#411-faseregel-besluttet): den laveste fase, hvis solver kan løse opgaven færdig. Fasen bestemmes af, hvad løseren kan huske, ikke af teknikkens bogstav. Derfor ligger fx Hidden Pair i en blok og stablede Snyder-par i fase 2, selv om de svarer til f og g (se tabellen i 4.1.2). |
| F4 | Hver opgave får også **tags** for de teknikker, solveren brugte, med id'erne i [4.1.2](#412-teknikker-tags-og-rækkefølge). Solveren prøver i hvert trin teknikkerne i rækkefølgen i 4.1.2, så tags viser, hvad jeg ville bruge, ikke alle teknikker der teoretisk virker. Det gør træning muligt (U1). |
| F5 | Opgavevælgeren kan filtrere efter fase og efter ét eller flere tags. Den sorterer efter fase og derefter efter `phase_breaks` (4.1.1). Løste opgaver markeres. |
| F6 | Egne opgaver kan indtastes eller indsættes som 81 tegn (`1`–`9`, og `0` eller `.` for tomme felter; andre tegn og linjeskift ignoreres). Har opgaven ingen eller flere løsninger, afvises den med en besked. Ellers vises dens fase. Kan solveren ikke løse den med a–g, vises den som "uden for stigen": den kan spilles, hints virker, indtil solveren går i stå, og derefter siger hintet, at opgaven er uden for stigen. I statistikken har den fasen `null`. Egne opgaver gemmes lokalt sammen med fremskridtet (F20). |

#### 4.1.1 Faseregel (besluttet)

Faserne defineres ud fra **hvad løseren kan huske**, ikke ud fra hvilken teknik der bruges. Det er det, notationen ændrer. Solveren efterligner min metode fase for fase, og **en opgaves fase er den laveste fase, der kan løse den færdig**.

**Fase 1: uden noter.** Solveren husker kun de placerede tal.
- Den scanner ét tal ad gangen (a). Mens den scanner tallet X, må den bruge "usynlige mure" for X: pointing (X's pladser i en blok ligger på én linje) og box-line (X's pladser på en linje ligger i én blok), gentaget, til der ikke kommer flere mure for X. Murene gælder **kun for X** og glemmes, når den går videre til næste tal, sådan som man arbejder i hovedet.
- Den placerer Hidden Singles i blokke, rækker og kolonner ud fra de placerede tal og X's mure (a).
- Den placerer Naked Singles ud fra de placerede tal i feltets række, kolonne og blok, uden mure (b og c, se 4.1.2).

**Fase 2: med Snyder-noter.** Solverens viden er de placerede tal plus et sæt Snyder-noter. En Snyder-note for X skrives i en blok, når X har præcis 2 mulige pladser i blokken. Noterne bliver stående, indtil X placeres i blokken. Ud fra de placerede tal og noterne udledes tre ting:
1. **Andre tal kan udelukkes.** Står 7's par andre steder i blokken, kan 7 ikke stå i dette felt. Det gør flere singler synlige, end tælling af synlige tal kan.
2. **Hidden Pair:** To felter i en blok deler de samme to noter. Så er felterne optaget, og andre tal kan ikke stå der (metode d).
3. **Stablede par:** To Snyder-par for samme tal i to blokke over hinanden ligger i de samme to kolonner. Så kan tallet slettes fra de to kolonner i den tredje blok i samme blok-søjle (huskeregel 3 under X-Wing). Det samme gælder rækker i blokke ved siden af hinanden.

Et Snyder-par, der ligger på én linje, virker desuden som en mur for sit tal, der ikke glemmes. "Mulige pladser" beregnes med de placerede tal, murene for tallet og de tre udledninger, gentaget, til intet ændrer sig. Udledningerne gemmes ikke for sig selv: de beregnes igen ud fra de placerede tal og noterne hver gang. Det, der huskes ud over tallene, er altså kun noterne, ligesom på papir.

**Fase 3: med fulde kandidater.** Solveren skriver alle kandidater for de tomme felter (ud fra de placerede tal) og husker herefter hver sletning. Den bruger singler, pointing og box-line på kandidaterne samt e, f og g. Kan den heller ikke løse opgaven her, afvises opgaven (F2).

**Rækkefølge i hvert trin:** Solveren tager ét træk ad gangen (en placering eller en sletning) og vælger altid det første træk i rækkefølgen i 4.1.2, startende med fase 1. Et træk fra en højere fase bruges kun, når ingen lavere fase har et træk. En opgaves fase er den højeste fase, der blev brugt i løsningen. Det svarer til "den laveste fase, der kan løse den færdig".

**Gennembrud inden for en fase (`phase_breaks`):** antallet af træk i løsningen, der kom fra opgavens fase, fordi ingen lavere fase havde et træk. En fase 1-opgave har altid 0. En fase 2-opgave med 1 gennembrud ligger lavere på stigen end en med 5, og det vises fx som "Fase 2 · 1 gennembrud". Det giver flere trin på stigen uden at indføre "let" og "svær".

**Antal trin (`steps`):** antallet af træk i løsningen, placeringer og sletninger tilsammen.

**Hvorfor netop denne regel:**
- **Den kan testes.** Hver fase er en algoritme, der enten løser opgaven eller går i stå. Der er ingen skøn.
- **Den passer til eksemplet i 1.2.** Pointing Pair havner i fase 1 (når muren placerer samme tal), Hidden Pair i fase 2 og Naked Pair i fase 3.
- **Den måler notation, ikke teknik.** Den samme teknik kan lande i forskellige faser, afhængigt af om den kan ses uden noter.

**Kalibrering (efter byggetrin 8, se 11.3):** Når hele appen er bygget, løser jeg 10–15 opgaver selv og noterer, hvornår jeg tog Snyder-noter og fulde kandidater i brug. Jeg sammenligner med solverens fase. Er vi uenige, justeres reglen. Den mest sandsynlige justering er, om murene i fase 1 må huskes på tværs af tal.

#### 4.1.2 Teknikker, tags og rækkefølge

Solveren, tags (F4), hints (F16) og gennemgangen (F19) bruger denne ene tabel. Rækkefølgen er den rækkefølge, solveren og hint-motoren prøver i hvert trin. Bogstavet er det, hintet nævner på niveau 1 (F17).

| # | Tag | Teknik | Bogstav | Fase | Træk |
|---|---|---|---|---|---|
| 1 | `hidden-single` | Hidden Single ved scanning, evt. med mure for samme tal | a | 1 | placering |
| 2 | `near-full-single` | Naked Single i et felt, hvis række, kolonne eller blok har 1–3 tomme felter | b | 1 | placering |
| 3 | `naked-single` | Øvrige Naked Singles (8 af 9 tal ses fra feltet) | c | 1 | placering |
| 4 | `snyder-single` | Single, der kun kan ses med Snyder-noterne (udledning 1) | d | 2 | placering |
| 5 | `snyder-hidden-pair` | Hidden Pair i en blok, vist af to ens Snyder-par (udledning 2) | d | 2 | sletning |
| 6 | `snyder-stacked-pairs` | Stablede Snyder-par (udledning 3) | d | 2 | sletning |
| 7 | `candidate-single` | Naked eller Hidden Single på fulde kandidater | a / c | 3 | placering |
| 8 | `pointing` / `box-line` | Pointing og Box-Line på fulde kandidater | a | 3 | sletning |
| 9 | `naked-pair` / `naked-triple` | Naked Pair / Triple | e | 3 | sletning |
| 10 | `hidden-pair` / `hidden-triple` | Hidden Pair / Triple | f | 3 | sletning |
| 11 | `x-wing` | X-Wing | g | 3 | sletning |

Tre konsekvenser, som tabellen afgør:
- **b kommer efter a.** En Hidden Single tagges altid `hidden-single`, også i et område med få tomme felter. b dækker kun de Naked Singles, man finder ved at se på næsten fulde områder. Uden den regel ville a altid komme først, og b aldrig blive brugt.
- **Mure i fase 1 er en del af `hidden-single`.** En Hidden Single, der kun findes med en mur, får desuden tagget `pointing` eller `box-line`. Fase 1-mure tæller ikke som træk for sig selv, fordi de glemmes. Som træk (række 8) findes de kun i fase 3.
- **I fase 3 følger hints også a → g.** Singler og mure på kandidaterne beholder deres bogstav (a eller c), og hintet siger, at det gælder kandidaterne. Derefter kommer e, f og g.

Nye teknikker (afsnit 9) tilføjes som nye rækker. Det ændrer ikke de eksisterende tags.

### 4.2 Bræt og noter

| ID | Krav |
|---|---|
| F7 | Tre noteformer: **Pen** (tal), **Snyder** (små tal i hjørnerne) og **Kandidater** (små tal i midten). Et felt kan have Snyder-noter for flere tal, fx 2 og 9 (metode d). Alle noteformer kan bruges når som helst. Fasen begrænser ikke værktøjerne, så Snyder-noter også kan skrives under første scanning. |
| F8 | **Snyder-tjek** (slået til som standard, kan slås fra): en Snyder-note for X markeres, hvis X ikke har præcis 2 mulige pladser i blokken, eller hvis feltet ikke er en af de 2 pladser. "Mulige pladser" beregnes som i solverens fase 2 (4.1.1) ud fra de placerede tal alene, så forkerte noter hos brugeren ikke påvirker tjekket. Har X kun 1 plads, er markeringen en påmindelse om, at det er en Hidden Single, der kan placeres. Tjekket markerer kun og forhindrer ikke noten (11.1). |
| F9 | **Snyder-skub:** Når brugeren placerer X i det ene felt af et af sine egne Snyder-par for X, fremhæves det andet felt, indtil næste handling (metode d, "skubber"). |
| F10 | **Udfyld kandidater** med ét tryk til fase 3: alle tomme felter får de kandidater, der ikke ses i feltets række, kolonne og blok. Eksisterende kandidater i feltet erstattes. Snyder-noterne bevares. Det er én handling i fortryd. |
| F10a | **Automatisk oprydning:** Når X placeres med Pen, slettes X fra kandidaterne i felterne i samme række, kolonne og blok og fra Snyder-noterne i samme blok. Oprydningen er en del af samme handling i fortryd. |
| F11 | Når et felt vælges, fremhæves dets række, kolonne og blok. Indeholder feltet et tal, eller vælges et tal på talknapperne, fremhæves alle felter med tallet og alle noter med tallet på hele brættet. |
| F12 | Tæller over, hvor mange af hvert tal der mangler (1–9), vist på talknapperne. Et tal, der er placeret 9 gange, vises som færdigt. |
| F13 | Fortryd/gentag for alle handlinger på brættet, også noter, Udfyld kandidater og sletning. Historikken gemmes med spillet (F20). |
| F14 | **Touch:** tryk på et felt vælger det. Under brættet er talknapper 1–9, Slet, Fortryd, Gentag og en vælger for noteform (Pen, Snyder, Kandidater), der altid viser den aktive form. Alle knapper er mindst 44×44 CSS-pixels. **Tastatur:** piletaster flytter valget, `1`–`9` skriver i den aktive noteform, `Backspace`/`Delete` sletter, `Mellemrum` skifter noteform i rækkefølgen Pen → Snyder → Kandidater, `Shift`+tal skriver en Snyder-note, `Alt`+tal skriver en kandidat, `Cmd`/`Ctrl`+`Z` fortryder, og `Shift`+`Cmd`/`Ctrl`+`Z` gentager. Tasterne genkendes på `event.code`, så `Shift` og `Alt` virker på alle tastaturlayouts. Et tal i en noteform, der allerede står i feltet, fjernes igen (slå til/fra). |
| F15 | **Fejlvisning** (slået fra som standard, kan slås til): Pen-tal, der afviger fra løsningen, markeres med både farve og et tegn, fx understregning (N8). Givne tal kan ikke ændres. |

### 4.3 Hints

| ID | Krav |
|---|---|
| F16 | Hint-motoren bruger samme solver og samme rækkefølge som vurderingen (4.1.2), så den foreslår mindst mulig notation først: a → b → c → d → e → f → g. Den regner ud fra de placerede tal (givne + Pen) og ignorerer brugerens noter, bortset fra én ting: en sletning, brugeren allerede har lavet i sine kandidater, springes over. Metode d er en notationsform, ikke en teknik. Hintet for d nævner derfor først, hvilket tal der skal have Snyder-noter, og peger derefter på det mønster, noterne afslører. |
| F17 | Hints gives i fire niveauer. Hvert tryk på Hint viser næste niveau for samme træk: **1)** teknikkens navn og bogstav ("prøv b: næsten fulde områder") → **2)** området (række, kolonne eller blok; for X-Wing og stablede par de to linjer eller blokke) → **3)** felterne → **4)** placeringen eller sletningen, som brugeren selv udfører. Hintet nulstilles, når brættet ændres. |
| F18 | Står der et Pen-tal, der afviger fra løsningen, peger hintet på det først (uanset F15). |
| F19 | **Gennemgang efter løsning:** Appen viser solverens løsning fra de givne tal, trin for trin, med teknikkens navn og bogstav for hvert træk, og man kan bladre brættet frem og tilbage. |

### 4.4 Tilstand, deling og statistik

| ID | Krav |
|---|---|
| F20 | Spil, noter, fortryd-historik, tid, hints, egne opgaver, indstillinger og de øvrige data, statistikken bruger (F23), gemmes i browseren (localStorage) efter hver handling. Tiden tæller kun, mens siden er synlig, og opgaven ikke er løst. |
| F21 | **Eksport/import** af alt fremskridt som én JSON-fil med et felt `schema_version`. Import viser, hvad filen indeholder, og erstatter de lokale data, når brugeren bekræfter. En fil med ukendt eller ugyldigt format afvises uden at ændre noget. Er der løst mindst én opgave siden sidste eksport, og er sidste eksport over 14 dage gammel (eller aldrig sket), vises en påmindelse om at eksportere. Baggrund: iOS kan slette lokalt gemte data fra sider, der ikke er brugt i længere tid. |
| F22 | En opgave kan deles som link, hvor de givne tal ligger i URL'en som 81 tegn (`?p=` + `0` for tomme felter). Det kræver ingen server, og linket virker også offline (N1). Er opgaven i banken, åbnes den som bankens opgave. Ellers behandles den som en egen opgave (F6). Linket deler kun opgaven, ikke fremskridtet. |
| F23 | **Statistik pr. opgave:** tid, antal hints, det højeste niveau, hvert hint nåede (F17), og **det højeste notationsniveau, der blev brugt**: 0 = ingen noter, 1 = Snyder, 2 = Kandidater (også via Udfyld kandidater). Et niveau tæller som brugt, så snart en note af den slags er skrevet, også hvis den slettes igen. **Statistik samlet** pr. fase og pr. tag: antal løste opgaver og to andele: *inden for fasen* (notationsniveau ≤ fase − 1, fx fase 2 uden Kandidater) og *under fasen* (notationsniveau < fase − 1, fx fase 2 helt uden noter). Andelene vises også pr. kalendermåned, så udviklingen over tid kan ses (1.5). |

---

## 5. Ikke-funktionelle krav

| ID | Område | Krav |
|---|---|---|
| N1 | Offline | En service worker gemmer hele appen, sprogfilen og opgavebanken ved første besøg. Appen kan herefter åbnes i flytilstand, også med `?p=…` i adressen (cachen slår sider op uden query-strengen). Når en ny version er hentet, vises "Ny version – genindlæs". Test: en headless browser åbner siden, slår netværket fra, genindlæser med og uden `?p=` og finder brættet. |
| N2 | Installérbar | Har et web-manifest og ikoner (inkl. `apple-touch-icon` som PNG), så den kan føjes til hjemmeskærmen på iPhone og til Dock på Mac. Test: manifestet kan parses og peger på filer, der findes i `_site`. |
| N3 | Ingen backend | Kun statiske filer. Browseren henter kun filer fra sitets egen oprindelse. Test: en headless browser åbner hver side og fejler, hvis der sendes en forespørgsel til en anden vært. |
| N4 | Privatliv | Ingen cookies, ingen analytics, ingen tredjeparts-scripts eller -skrifttyper. Testen i N3 dækker også dette, og en test fejler, hvis `document.cookie` ikke er tom. |
| N5 | Størrelse | Appens egne filer inklusive opgavebank og sprogfil under 1 MB. Quartos runtime kommer oveni (Bootstrap ca. 850 KB og OJS ca. 880 KB i et tilsvarende Quarto-site). Alt, service workeren cacher, er samlet under 3 MB. Test: et script summerer størrelsen af filerne i `_site` og cachelisten. |
| N6 | Svartid | Et tryk opdaterer brættets tilstand og DOM synkront i samme event-handler. Et hint findes på under 100 ms på en iPhone. Det sikres med en test, der kræver under 20 ms pr. hint i `node --test` for hvert trin i løsningen af hver fixture. |
| N7 | Platforme | Safari på iPhone (seneste iOS) og Safari på Mac. Fungerer i stående og liggende format, fra 320 CSS-pixels bredde. Automatiske browsertests kører i Playwright med WebKit og iPhone-viewport. Rigtig iPhone testes af ejeren (11.3). |
| N8 | Tilgængelighed | Lyst og mørkt tema efter systemindstillingen (`prefers-color-scheme`). Farve bærer aldrig betydning alene: givne tal og Pen-tal adskilles også ved vægt, og markeringer (fejl, Snyder-tjek, hint) har også et tegn eller en form. Tekst og tal har kontrast mindst 4,5:1 i begge temaer (WCAG AA), tjekket med axe-core i browsertestene. |
| N9 | Licens | Open source (MIT), som Economic Series Explorer. |
| N10 | Sprog | Brugerfladen er på dansk fra start. Al tekst ligger i én sprogfil pr. sprog (fx `i18n/da.json`), og ingen tekst står direkte i koden. Sproget vælges efter browserens indstilling med dansk som standard. Engelsk og tysk tilføjes senere ved kun at lægge en ny sprogfil til. Teknikkernes navne (Hidden Single, X-Wing osv.) er faste fagudtryk og oversættes ikke. Test: hver tekstnøgle, koden bruger, findes i `i18n/da.json`. |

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
| Sudoku-logik | `js/sudoku.js`: rene funktioner som `findHiddenSingle()`, `findPointing()`, `findNakedPair()`, `findXWing()`, `solve()`, `rate()` og `countSolutions()` (F2). ES-modul uden afhængigheder, som både Node og browseren kan importere | Rene funktioner kan testes uden browser |
| Opgavebank | `scripts/generate-puzzles.mjs` (Node) genererer opgaverne med et fast seed, så resultatet kan genskabes, og skriver `data/puzzles.json`, som committes. En test vurderer hele banken igen med `sudoku.js` og fejler, hvis en opgaves fase, tags, `phase_breaks`, `steps` eller løsning afviger, eller hvis en opgave ikke har præcis én løsning. En opgaves `id` ændres aldrig: når banken udvides (byggetrin 6), tilføjes nye opgaver, og de eksisterende bevares, så gemt fremskridt passer. Når generatoren ikke når målet (300 pr. fase) inden for 30 minutter, gemmer den det, den har, og antallet noteres i `specs/questions.md` | Testen sikrer, at banken aldrig er uenig med solveren, når solveren ændres |
| Site | Quarto med Observable JS til opgavevælger, statistik og indstillinger | Kendt stack, intet JS-byggetrin |
| Spillebræt | `js/board.js`: én selvstændig komponent (DOM-element med egen tilstand), som indsættes på siden | Et spillebræt har for meget intern tilstand til Observables reaktive celler |
| Offline | `sw.js` + manifest, lagt i `resources` i `_quarto.yml`. Et lille `post-render`-script skriver listen over filer og et versionsnummer ind i `sw.js` efter `quarto render` | Quarto laver ingen service worker selv, og cachen skal versioneres pr. build (se risici) |
| Tests | `./run-tests.sh` kører (1) `node --test` på faste opgaver i `tests/fixtures/` og banktesten, og (2) browsertests med Playwright (WebKit) mod et renderet `_site`: N1–N5, N8 og et spil, der spilles færdigt. Playwright og axe-core er udviklingsafhængigheder i `package.json` og sendes ikke med sitet. Mangler Quarto eller Playwrights browser, fejler scriptet med en tydelig besked. Med `SKIP_BROWSER_TESTS=1` springes del (2) over | Logikken testes uden browser, og browserkravene testes automatisk |
| CI | `.github/workflows/test.yml` kører `./run-tests.sh` (begge dele) på hver pull request. `build-site.yml` kører ved push til `main`: tests, `quarto render`, og udgiver `_site` med `actions/upload-pages-artifact` og `actions/deploy-pages` (med `permissions: pages: write, id-token: write`) | CI har fuld netadgang, så browsertests altid kan køre der, også hvis skymiljøet ikke kan hente Playwrights browser (11.4) |
| Hosting | GitHub Pages med "GitHub Actions" som kilde, på `mortenlorenzen.github.io/sudoku-ladder/`. Alle stier er relative, og service workerens scope er `/sudoku-ladder/` | Sitet ligger under en undermappe, ikke i roden |

### 6.2 Vigtige designvalg

- **Én solver, to steder.** Den samme `sudoku.js` vurderer opgaver ved byggetid og i tests og giver hints i browseren. Så kan vurdering og hints aldrig være uenige. Derfor bruges Node i CI i stedet for R, selv om mønstret er det samme som `get_data.R`. Med R skulle solveren skrives to gange.
- **Intet WebAssembly og intet webR.** JavaScript er hurtigt nok til 9×9, og det holder appen lille og hurtig at starte.
- **Ingen gæt i solveren.** Den kender kun teknikkerne a–g. En opgave, den ikke kan løse, kommer ikke med i banken.
- **Egen kode.** WASudoku og Sudoku Exchange er AGPL-licenseret og bruges kun som inspiration til adfærd. Ingen kode kopieres, så appen kan være MIT, ligesom Economic Series Explorer behandlede sin inspirationskilde.
- **Solveren modellerer det, mennesket kan huske**, ikke den teoretisk sværeste teknik. Se faseregel 4.1.1.
- **Tjek Quartos egne afhængigheder.** I Economic Series Explorers build henter temaet `cosmo` skriften Source Sans Pro fra Google Fonts, og OJS-runtimen har `cdn.jsdelivr.net` som kilde til npm-biblioteker. Begge dele bryder N1 (offline) og N4 (privatliv). Brug et tema uden eksterne skrifttyper, fx Quartos standardtema, eller fjern importen. Brug ikke OJS-`import` eller `require` af npm-biblioteker, og brug ikke biblioteker fra OJS' standardbibliotek (fx `Plot`, `d3`), før browsertesten i N3 har vist, at de hentes lokalt. Statistikken kan vises som HTML-tabeller. Testen i N3 erstatter et manuelt tjek af netværksfanen.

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

Eksemplet er kontrolleret med en prototype af fase 1-solveren (faseregel 4.1.1): opgaven løses med 51 Hidden Singles fra 30 givne tal, uden mure og uden Naked Singles. Løsningen er den samme som i `solution`. Eksemplet skal ligge i `tests/fixtures/` med netop disse værdier.

`givens` og `solution` er 81 tegn, række for række, med `0` for tomme felter. `techniques` bruger tags fra 4.1.2. `phase_breaks` og `steps` er defineret i 4.1.1. Filen er et JSON-array af sådanne objekter, sorteret efter `id`.

---

## 7. Roadmap (byggetrin)

Byggetrinene er ikke det samme som løsningsfaserne. Hvert byggetrin efterlader et site, der virker, og hvert byggetrin har tests. Arbejdet foregår spec-first, som i Economic Series Explorer (`specs/`, `CLAUDE.md`, PR til `main`).

"Færdig når" betyder altid: de nævnte krav har tests i trinnets `validation.md`, `./run-tests.sh` er grøn, og sitet er udgivet fra `main`. Hvert krav (F og N) hører til et byggetrin. F3, F4 og N6 deles mellem to trin, som tabellen viser.

| Trin | Indhold | Krav | Færdig når |
|---|---|---|---|
| 1 | Skelet: Quarto-site med standardtema, `test.yml` og `build-site.yml`, `run-tests.sh`, `package.json`, spec-struktur og `CLAUDE.md` (11.1), sprogfil `i18n/da.json` | N3, N4, N9, N10 | Siden er live på GitHub Pages, og browsertesten for N3/N4 kører i CI |
| 2 | Bræt: `board.js` med Pen, valg, tastatur/touch, fortryd, fremhævning, tæller, fejlvisning, tema | F11–F15, N6 (tryk), N7, N8 | En fast opgave kan spilles færdig med tastatur og med touch i Playwright |
| 3 | Solver fase 1 (a–c), `rate()`, `countSolutions()` og tests | F2, F3 (fase 1), F4 (fase 1) | Fixtures med kendt fase, tags og `steps` vurderes korrekt, herunder eksemplet i 6.3 (kalibrering med ejeren sker efter byggetrin 8, se 11.3) |
| 4 | Opgavebank: generator med fast seed, `puzzles.json`, banktest, opgavevælger | F1, F5 | Banken har præcis 300 fase 1-opgaver, og banktesten er grøn |
| 5 | Noter: Snyder, Kandidater, Snyder-tjek, Snyder-skub, Udfyld kandidater, oprydning | F7–F10a | Hvert krav har en test af brættets tilstand |
| 6 | Solver d–g, hints i fire niveauer, gennemgang efter løsning. Banken udvides med fase 2 og 3 | F3, F4 (alle faser), F16–F19, N6 (hint) | Hver række i 4.1.2 har mindst én fixture, der viser tag, fase og hint på alle fire niveauer, og banken har 300 opgaver i hver fase (eller færre efter reglen i 6.1) |
| 7 | Offline og tilstand: service worker, manifest, localStorage, eksport/import, "ny version" | F20, F21, N1, N2, N5 | Playwright åbner appen, spiller nogle træk, slår netværket fra, genindlæser og finder spillet bevaret. iPhone testes af ejeren (11.3) |
| 8 | Deling, egne opgaver, statistik | F6, F22, F23 | Et link med `?p=` åbner opgaven, også offline. En egen opgave med 0 eller 2 løsninger afvises. Statistikken viser de rigtige tal for et kendt sæt gemte spil |

**Trin 8 er udskudt (december 2026).** Ejeren har valgt at prioritere opgaver, der føles gode at spille og er målrettet forskellige spillerprofiler (se `docs/book/`), før trin 8. Kalibreringen i 11.3, der står til "efter byggetrin 8", kan derfor ske, før trin 8 er bygget.

---

## 8. Åbne spørgsmål

1. ~~**Hvornår tæller noget som fase 2?**~~ Besluttet: se [4.1.1 Faseregel](#411-faseregel-besluttet). Det, der er tilbage, er kalibreringen efter byggetrin 8 (11.3).
2. ~~**Skal Snyder-tjekket være streng?**~~ Besluttet: det markerer kun en note, der bryder reglen, og forhindrer den ikke (se [11](#11-beslutninger-til-autonom-kørsel)).
3. ~~**Hvor mange opgaver?**~~ Besluttet: 900 opgaver (300 pr. fase), og der kommer ingen generator i browseren endnu. Når generatoren ikke når målet, gælder reglen i 6.1.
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
| iOS sletter lokalt gemte data | Fremskridt forsvinder | Eksport/import med påmindelse (F21) |
| Service worker leverer en gammel version | Nye funktioner vises ikke | Versionér cachen pr. build, og vis "Ny version – genindlæs" (N1) |
| Touch-styring på en lille skærm | Fejltryk, især i noteform | Store knapper, tydelig noteform-indikator, fortryd |
| Fasen passer ikke til min oplevelse af, hvor meget notation en opgave kræver | Progressionen føles forkert | Kalibrér fasereglen (4.1.1) efter byggetrin 8 på opgaver, jeg kender (11.3) |
| Snyder-tjek er for streng eller for løs | Irriterer i stedet for at hjælpe | Kan slås fra (F8) |
| Generatoren finder for få fase 2- eller fase 3-opgaver | Byggetrin 6 bliver aldrig færdigt | Tidsgrænse og notat i `specs/questions.md` (6.1) |
| Skymiljøet kan ikke hente Quarto eller Playwrights browser | Threads kan ikke køre hele `./run-tests.sh` | CI kører altid alle tests (6.1). Ejeren åbner for domænerne i miljøet (11.4) |

---

## 11. Beslutninger til autonom kørsel

Dette afsnit gør PRD'en til det eneste input for de threads i et Claude Code-projekt, der bygger appen uden at stille spørgsmål undervejs (11.4). "Thread" er den session i skyen, der bygger ét byggetrin. "Koordinator" er projektets samtale, der starter threads. Hvor afsnittet og resten af PRD'en er uenige, gælder dette afsnit. Henvisninger til Economic Series Explorer er baggrund: threads har ikke adgang til det repo, så alt, de skal bruge, står i denne PRD og de to andre dokumenter i `docs/`.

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
| Branches og PR'er | Én thread, én branch og én PR pr. byggetrin. Threaden merger selv sin PR med squash, når `./run-tests.sh` og CI-checket `test` er grønne (11.4), og stopper derefter. Koordinatoren starter næste byggetrin. `main` er beskyttet af et ruleset: kun via PR, kun squash, 0 godkendelser |
| Fasereglen | Bygges som beskrevet i 4.1.1. Kalibreringen udskydes til efter byggetrin 8 (se 11.3) |

### 11.2 Hvornår en thread må stoppe og spørge

Threaden arbejder videre uden at spørge, så længe et valg kan træffes ud fra PRD'en. Den træffer selv tekniske valg, som PRD'en ikke nævner, og noterer dem i `specs/tech-stack.md` under "Decisions log". Den må kun stoppe, når:
1. et krav i PRD'en ikke kan lade sig gøre teknisk, eller to krav er i modstrid. Så vælger den den løsning, der bedst holder N1 (offline) og N4 (privatliv), noterer valget i `specs/questions.md` og fortsætter. Den stopper kun, hvis ingen løsning holder begge.
2. en handling kræver ejerens konto eller adgang, fx repo-indstillinger, rulesets, miljøets netadgang eller en merge, som rettighederne ikke tillader. Så skriver den, hvad ejeren skal gøre, i `specs/questions.md` og i PR-beskrivelsen og stopper.

Uafklarede valg, som threaden selv træffer, skrives i `specs/questions.md` med begrundelse, så ejeren kan se dem bagefter (11.3).

### 11.3 Det, ejeren gør bagefter

| Hvad | Hvornår |
|---|---|
| Kalibrering af fasereglen: løse 10–15 opgaver og sammenligne med solverens fase (4.1.1) | Efter byggetrin 8. Uenighed bliver en ny spec |
| Test på iPhone i flytilstand (N1, byggetrin 7) og daglig brug (1.5) | Efter byggetrin 8. Threaden tester offline i en headless browser (byggetrin 7) |
| Gennemgang af de mergede PR'er og `specs/questions.md` | Løbende eller til sidst |

### 11.4 Kørsel i et Claude Code-projekt

Appen bygges i et [Claude Code-projekt](https://code.claude.com/docs/en/claude-projects): en koordinerende samtale, der starter threads i skyen. Threads kører i auto mode og fortsætter, når Mac'en er lukket.

| Regel | Hvorfor |
|---|---|
| **Ét byggetrin ad gangen.** Koordinatoren starter én thread pr. byggetrin og starter først den næste, når den forriges PR er merget | Byggetrinene bygger på hinanden. Parallelle threads ville røre de samme filer og bruge limits hurtigere |
| **Kør `./run-tests.sh` eksplicit før hver PR**, og skriv resultatet i PR-beskrivelsen. Kan browsertestene ikke køre i miljøet, køres `SKIP_BROWSER_TESTS=1 ./run-tests.sh`, og det skrives i PR-beskrivelsen. Så er CI-checket `test` det, der afgør browsertestene | Repoets `.claude/settings.json` (hooks, tilladelsesregler) bruges ikke i projekt-threads, så en Stop-hook kører ikke testene. `CLAUDE.md` læses |
| **Brug `gh api` (REST), ikke `gh pr`.** Opret PR med `gh api repos/mortenlorenzen/sudoku-ladder/pulls -f title=… -f head=… -f base=main -f body=…`, læs CI med `gh api repos/mortenlorenzen/sudoku-ladder/commits/<sha>/check-runs`, og merge med `gh api -X PUT repos/mortenlorenzen/sudoku-ladder/pulls/<nr>/merge -f merge_method=squash` | Skyens GitHub-proxy afviser GraphQL, som `gh pr` og `gh issue` bruger |
| **Merge med squash, når testene og CI er grønne** (11.1). Afviser GitHub merget, bliver PR'en liggende. Threaden skriver fejlbeskeden i PR-beskrivelsen og i `specs/questions.md`, og koordinatoren venter på, at ejeren merger, før næste byggetrin starter | Dokumentationen lover ikke, at threads kan merge selv, så der skal være en vej, når det ikke virker |
| **Vent på, at sitet er udgivet**, før byggetrinnet meldes færdigt: `build-site.yml` på `main` skal være grøn (`gh api repos/mortenlorenzen/sudoku-ladder/actions/runs?branch=main`) | Hvert byggetrin skal efterlade et site, der virker (7) |
| **PRD'en, `sudoku-teknikker.md` og `sudoku-app-landskab.md` ligger i repoet** i `docs/` | Hver thread læser repoet. Det er ikke sikkert, at filer uploadet til projektet er de samme som dem i repoet |
| **Opsætningsscriptet i miljøet installerer Node, Quarto og Playwrights WebKit** (scriptet står nedenfor). Threads kan ikke ændre det selv | Tests kræver Node, `quarto render` kræver Quarto, og browsertestene kræver WebKit. Standardmiljøet ("Limited" med pakkeregistre) når npm og GitHub, men ikke Playwrights browser-CDN |

**Ejerens opsætning før start** (status pr. 29. november 2026):

1. ✅ Repoet `sudoku-ladder` er oprettet (offentligt, MIT), og de tre dokumenter ligger i `docs/`.
2. ✅ GitHub Pages er slået til med "GitHub Actions" som kilde.
3. ✅ Rulesettet `protect-main` beskytter `main`: kun via PR, kun squash, 0 godkendelser, ingen force-push eller sletning. "Require extra approval for unattributed changes" er slået fra, så den ikke blokerer threadens merge. Efter byggetrin 1 kan CI-checket `test` gøres påkrævet i rulesettet.
4. ⬜ Installér Claude GitHub App på repoet (kunne ikke tjekkes ved gennemgangen). Det er ikke nok at forbinde GitHub med `/web-setup`.
5. ⬜ Opret projektet med repoet som kontekst og målet "Byg Sudoku Ladder efter docs/sudoku-app-prd.md".
6. ⬜ Under Project settings → Environment → miljøet: sæt netadgang til "Limited" med pakkeregistre og tilføj domænerne `cdn.playwright.dev`, `playwright.download.prss.microsoft.com` og `playwright.azureedge.net` (eller vælg "Full"). Indsæt dette opsætningsscript:

   ```bash
   #!/bin/bash
   set -euo pipefail
   QUARTO_VERSION=1.11.9
   if ! command -v quarto >/dev/null; then
     curl -fsSL -o /tmp/quarto.deb \
       "https://github.com/quarto-dev/quarto-cli/releases/download/v${QUARTO_VERSION}/quarto-${QUARTO_VERSION}-linux-amd64.deb"
     sudo dpkg -i /tmp/quarto.deb || dpkg -i /tmp/quarto.deb
   fi
   node --version
   if [ -f package.json ]; then
     if [ -f package-lock.json ]; then npm ci; else npm install; fi
     npx playwright install --with-deps webkit || echo "Playwright WebKit kunne ikke hentes: brug SKIP_BROWSER_TESTS=1"
   fi
   ```

   Scriptet tåler, at `package.json` ikke findes endnu (før byggetrin 1). `build-site.yml` og `test.yml` bruger samme Quarto-version.
7. ⬜ Skriv i Project settings → Memory → Project instructions: "PRD'en i docs/sudoku-app-prd.md er eneste input. Følg afsnit 11. Ét byggetrin ad gangen. Kør `./run-tests.sh` før hver PR. Brug `gh api`, ikke `gh pr`. Merge selv med squash, når testene og CI er grønne."
