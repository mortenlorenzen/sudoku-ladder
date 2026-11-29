# Sudoku-app-landskab: Mac og iPhone

Gratis og open source sudoku-apps til Mac og iPhone. Oplysningerne er tjekket mod nettet i november 2026.

**Status:** ✅ = bekræftet via kildekode, butiksside eller projektside · ⚠️ = kun delvist bekræftet

---

## 1. Arkitekturer: hvor kører appen?

| Type                                          | Kører på         | Moderne / tung | Pros                                                                                                  | Cons                                                                                                          |
| --------------------------------------------- | ---------------- | -------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Native iOS-app**                            | iPhone (og iPad) | **Moderne, let:** SwiftUI er Apples nuværende standard. Lille, hurtig og batterivenlig, og iCloud-synk kræver ingen egen server | Hurtig, god touch-styring, virker offline, kan synkronisere via iCloud                                | Få open source-apps på iOS, og du kan ikke tjekke, at App Store-versionen svarer til kildekoden               |
| **Browser – lokal logik (PWA / WebAssembly)** | iPhone + Mac     | **Afhænger af varianten:** PWA med service worker (WASudoku, Super Sudoku) er den mest moderne og bygget local-first. Én HTML-fil (Bare Sudoku) er en gammel teknik, men let og robust. En web-app uden service worker (Sudoku Exchange) er moderne, men halvt færdig, fordi den ikke virker offline | Samme app på begge enheder, intet at installere, ingen konto, privat, ofte offline efter første besøg | Ingen synkronisering mellem enheder. Data ligger i browserens lager og kan forsvinde, hvis browserdata ryddes |
| **Browser – server/sky**                      | iPhone + Mac     | **Klassisk:** den traditionelle model, hvor udbyderen styrer det hele. Let for dig, men du er afhængig af udbyderen | Store opgavebiblioteker, varianter, læringsværktøjer, deling via link                                 | Kræver net. Udbyderen ser dine data. Kan ændre forretningsmodel (fx begynde at vise reklamer)                 |
| **Lokalt Mac-program**                        | Mac              | **Gammeldags, tung:** HoDoKu er Java/Swing. Java skal installeres, brugerfladen er fra 00'erne, og den er ikke opdateret siden 2012 | Kraftige solvere og analyseværktøjer, stor skærm, helt offline                                        | Ikke til iPhone. Det bedste værktøj (HoDoKu) kræver Java og er ikke længere vedligeholdt                      |

**Selv-hosting** (fx WASudoku eller Super Sudoku via Docker) bruger moderne teknik, men er tungt for et sudokuspil: det kræver en server, opdateringer og vedligehold.

Moderne er ikke det samme som bedre: HoDoKu er den tungeste, men også det stærkeste træningsværktøj.

**Tommelfingerregel:** Browser-apps med lokal logik er den nemmeste vej til open source, offline og uden konto på både iPhone og Mac.

---

## 2. Apps

### 2.1 iPhone (native)

| App | Open source | Reklamefri | Offline | Detaljer | Status |
|---|---|---|---|---|---|
| **SwiftSuDoKu** (Rasmus Krämer) | Ja ([GitHub](https://github.com/rasmuslos/SwiftSuDoKu)) | Ja | Ja | Rolig brugerflade, basale hints og statistik. Hobbyprojekt. Kræver iOS 17.2+, ca. 1,9 MB, findes på engelsk og tysk | ✅ |
| **Sydoku: Daily Sudoku Puzzles** (Syzygy Softwerks) | Ingen offentlig kildekode fundet | Ja | Ja | iCloud-synk (start på iPhone, fortsæt på iPad), daglige opgaver, temaer. Kræver iOS 18.6+. Udvikleren indsamler ingen data ifølge privatlivsmærket. **Ikke verificeret til macOS** | ⚠️ |
| **Sven's SudokuPad** | Nej | Ja | Ja | Samme løser som Cracking the Cryptic bruger: noter og farver, egne opgaver. **Koster ca. $2.99.** Webversionen er gratis og bedre opdateret. Kræver iOS 11+ | ✅ |

### 2.2 Browser – kører helt i browseren (iPhone + Mac)

Al logik kører på din enhed, og ingen server regner med. Ingen ser dine data, og appen kan leve videre, selv om siden lukker, fordi open source-koden kan hostes af andre. Om den virker uden net, afhænger af appen (se kolonnerne).

- **Offline:** Appen virker uden net, efter du har åbnet den én gang.
- **Gem som fil:** Du kan gemme appen som en fil på din Mac eller iPhone og åbne den direkte, også hvis hjemmesiden forsvinder.

| Web-app | Open source | Offline | Gem som fil | Detaljer | Status |
|---|---|---|---|---|---|
| **Bare Sudoku (web)** | Ja ([baresudoku-web](https://github.com/alparslandev/baresudoku-web)) | Ja | Ja (én HTML-fil) | 4 sværhedsgrader, noter, fortryd, tastaturstyring, mørk tilstand, 36 sprog, ingen sporing. **Hints forklarer logikken** fra singler op til X-Wing, Y-Wing, Swordfish og XYZ-Wing | ✅ |
| **WASudoku** (h3nc4) | Ja (AGPL-3.0) | Ja (installeres som PWA) | Nej | Generator og solver i browseren, 5 sværhedsgrader, løsning trin for trin med navngivne teknikker. Se [afsnittet om WASudoku](#3-wasudoku-koncept-og-features) | ✅ |
| **Super Sudoku** (TN1ck) | Ja (MIT) | Ja (PWA, service worker gemmer hele appen ved første besøg) | Nej | Generator til ubegrænsede opgaver i 5 sværhedsgrader, noter, fortryd, hints. Fremskridt og indstillinger gemmes i browserens localStorage. Live-siden har Cloudflare-statistik (anonym besøgsmåling) | ✅ |
| **Sudoku Exchange** | Ja (AGPL-3.0, [grantm/sudoku-web-app](https://github.com/grantm/sudoku-web-app)) | Nej – kræver net for at åbne siden (ingen service worker). Et spil i en åben fane fortsætter uden net | Nej | **Dual pencil-mark-tilstand til Snyder Notation**, farvelægning, mørk tilstand, egne opgaver, tjek for entydig løsning. **Ingen indbygget generator:** opgaver indtastes eller indsættes, eller vælges fra en liste over nyligt delte opgaver, som hentes fra serveren (`/recently-shared`). Deling via link lægger opgaven i selve URL'en (`?s=…`) | ✅ |

### 2.3 Browser – afhænger af en server (iPhone + Mac)

Opgaver, hints eller funktioner hentes fra udbyderens server. Det kræver net, udbyderen kan se dine data, og appen forsvinder, hvis siden lukker. Til gengæld får du store biblioteker, varianter og læringsværktøjer.

| Web-app | Open source | Detaljer | Status |
|---|---|---|---|
| **SudokuPad** ([sudokupad.app](https://sudokupad.app)) | Nej | Branchestandard for noter, farver og varianter. Opgaver deles og indlæses via links. Gratis | ✅ |
| **Sudoku.coach** | Nej | Trin-for-trin solver og gradvise hints. Opgavernes sværhedsgrad vurderes med SE- og HoDoKu-ratings. Fandt ingen kilde, der bekræfter, at den er reklamefri | ⚠️ |

### 2.4 Mac (lokalt program)

| Program | Open source | Detaljer | Status |
|---|---|---|---|
| **HoDoKu** | Ja (GPLv3) | Generator, solver, **træner og analysator** med 70–90+ menneskelige teknikker (fisk, wings, kæder, ALS). Java/Swing, så Java skal installeres. Sidste version er 2.2 fra 2012, men den er stadig referenceværktøjet | ✅ |

---

## 3. WASudoku: koncept og features

[wasudoku.h3nc4.com](https://wasudoku.h3nc4.com) · [GitHub](https://github.com/h3nc4/WASudoku) · AGPL-3.0 · af Henrique Almeida

### 3.1 Koncept

En sudoku-app, der kører helt i browseren, uden konto og uden backend. Solveren er skrevet i Rust og kompileret til WebAssembly. Den løser som et menneske, med navngivne teknikker, og bruger kun backtracking, når teknikkerne ikke rækker. Løsning og generering kører i Web Workers, så brugerfladen ikke hakker. Frontenden er bygget med Astro og TypeScript.

### 3.2 Offline og privatliv (tjekket på live-siden)

- **Virker offline:** Den aktive service worker (`sw.js`) gemmer hele appen ved første besøg (8 filer: HTML, JavaScript, worker, WASM-motor, skrifttyper og manifest).
- **Gemmes lokalt:** Spillet, timeren og fejlene gemmes i browserens localStorage og åbner igen, hvor du slap.
- **Ingen tredjepart:** Ingen cookies, og alle filer hentes fra wasudoku.h3nc4.com. Der er ingen analytics-scripts.

### 3.3 Features

| Feature | Hvad den gør |
|---|---|
| **5 sværhedsgrader efter teknik** | Easy, Medium, Hard, Expert og Extreme sættes efter den sværeste teknik, opgaven kræver. Generatoren sikrer, at der kun er én løsning |
| **Solve med begrundelse** | Viser hvert trin, solveren tog, med teknikkens navn og de felter, der indgår. Du kan bladre frem og tilbage og se brættet, som det så ud ved hvert trin |
| **Hint** | Viser næste trin uden at placere tallet. Har du skrevet et forkert tal, peger hintet på det først |
| **Noter** | Tre noteformer: Pen, Corner (hjørne) og Center. Kandidater kan auto-udfyldes |
| **Sticky numbers** | Lås ét tal og tryk det ind i flere felter i træk |
| **Create Your Own** | Indtast eller indsæt en opgave. Appen tjekker, at den har præcis én løsning |
| **Deling** | Del en opgave som link, eller kopiér brættet som tekst |
| **Øvrigt** | Fortryd/gentag, pause, lyst/mørkt tema, tastaturgenveje, tæller over hvor mange af hvert tal der mangler |

### 3.4 Teknikker i solveren (i den rækkefølge, de forsøges)

| Niveau | Teknikker | Bruges fra |
|---|---|---|
| Basic | Naked Single, Hidden Single | Easy |
| Intermediate | Naked Pair/Triple, Pointing Pair/Triple, Hidden Pair/Triple, Box-Line Reduction | Medium |
| Advanced | X-Wing, Swordfish, XY-Wing, XYZ-Wing, Skyscraper, Two-String Kite | Hard |
| Master | Jellyfish, Unique Rectangle Type 1, W-Wing | Expert (mindst 2 Master-trin) |
| Backtracking | Gætter dybde-først, når logikken ikke rækker | Extreme |

### 3.5 Passer til min metode

- **Snyder Notation:** Der er ingen dedikeret Snyder-tilstand som i Sudoku Exchange, men **Corner**-noterne kan bruges til Snyder-noter i hjørnerne.
- **Teknik a–g:** Alle mine teknikker (singler, pointing pairs, box-line, naked/hidden pairs og triples, X-Wing) findes som navngivne trin. "Solve med begrundelse" kan derfor bruges til at tjekke, hvilken teknik jeg overså.

### 3.6 Drift og version

- **Live:** [wasudoku.h3nc4.com](https://wasudoku.h3nc4.com) (Cloudflare) og [gh.wasudoku.h3nc4.com](https://gh.wasudoku.h3nc4.com) (GitHub Pages). Siden findes også som Tor-tjeneste.
- **Aktivitet:** Aktivt udviklet: over 1.200 commits, og seneste release er v4.1.0 fra november. Det er et lille projekt med kun 2 stjerner på GitHub.
- **Selv-hosting:** Et Docker-image (`h3nc4/wasudoku`, nginx) og en statisk build (`WASudoku.tar.gz`), som skal serveres fra en webserver.

### 3.7 Sammenligning med min egen app (Economic Series Explorer)

[Economic Series Explorer](https://mortenlorenzen.github.io/economic-series-explorer/) er min egen browser-app: en R-pipeline henter data hver dag i CI og gemmer dem som JSON, og et Quarto-site med Observable JS på GitHub Pages viser dem. De to apps ligger i samme arkitektur-"boldgade".

**Fælles fundament**

| Princip | Economic Series Explorer | WASudoku |
|---|---|---|
| Kun statiske filer, ingen backend | ✅ | ✅ |
| Alle beregninger i browseren | ✅ indeksering, nedsampling, eksport | ✅ solver, generator |
| Hosting | GitHub Pages | Cloudflare + GitHub Pages |
| Logikken er adskilt fra UI og kan testes | `js/series.js` med rene funktioner + `node --test` | Rust-motor + vitest/playwright |
| Open source | MIT | AGPL-3.0 |

**Forskelle**

| | Economic Series Explorer | WASudoku |
|---|---|---|
| Det tunge | Data: R henter og bearbejder i CI | Beregning: løse og generere |
| Sprog i browseren | JavaScript (Observable) | Rust → WebAssembly i Web Worker |
| Byggetrin | Intet JS-build, Quarto renderer | Astro + TypeScript-build |
| Brugerflade | Reaktive kontroller → graf | Interaktivt spillebræt med meget tilstand |
| Offline | Nej (Quarto laver ingen service worker) | Ja (service worker) |
| Gemmer brugerens tilstand | Nej | Ja (localStorage) |

**Konklusion: Jeg kan bygge min egen med mine principper**

- **WebAssembly er ikke nødvendigt.** En solver med menneskelige teknikker og en generator med entydighedstjek tager millisekunder i almindelig JavaScript på et 9×9-bræt.
- **Brugerfladen er den svære del.** Et spillebræt med valgt felt, tastatur, noter og fortryd er meget intern tilstand. Det passer bedst som én selvstændig JS-komponent, mens Observable bruges rundt om brættet.
- **Pipeline-mønstret kan genbruges.** CI kan generere en opgavebank i forvejen og vurdere hver opgave efter mine teknikker a–g, ligesom `get_data.R` laver `data/*.json`.
- **Nyt at lære:** en service worker, så appen virker offline på iPhone.
- **webR (R i browseren via WebAssembly)** følger samme mønster som WASudoku, men passer dårligt til et spil. R skal hentes ved opstart, mobilbrowsere har begrænset RAM, hvert kald er en besked frem og tilbage, og GitHub Pages kan ikke sætte de headere, der kræves for den hurtige kanal. Brug hellere R ved byggetid og JavaScript i browseren.

Kravene til min egen app står i [sudoku-app-prd.md](sudoku-app-prd.md).

---

## 4. Use cases → anbefaling

| Jeg vil … | Bedste valg | Hvorfor |
|---|---|---|
| **Spille med Snyder Notation** (min stil) | **Sudoku Exchange** | Den eneste app fundet med en dedikeret Snyder-tilstand. Virker på iPhone og Mac |
| Have en native open source-app på iPhone | **SwiftSuDoKu** | Den eneste bekræftede open source native app |
| Spille på iPhone og Mac med samme app | En browser-app: **Sudoku Exchange** / **Bare Sudoku (web)** | Samme app overalt. Bemærk, at fremskridt ikke synkroniseres |
| Synkronisere mellem iPhone og iPad | **Sydoku** | iCloud-synk, men ikke bekræftet open source |
| Spille helt offline og privat | **Bare Sudoku (web)** · **WASudoku** | Alt kører lokalt, uden server og uden konto |
| Træne teknikker (X-Wing m.m.) | **WASudoku** · **HoDoKu** (Mac) · **Bare Sudoku** hints · **Sudoku.coach** | WASudoku viser løsningen trin for trin med teknikkens navn, også på iPhone. HoDoKu er det dybeste værktøj. Bare Sudoku forklarer hints op til X-Wing og Swordfish |
| Spille varianter (Killer, Thermo osv.) | **SudokuPad** (web) | Standardværktøjet blandt variant-løsere |

---

## 5. Browser-app som app på iPhone og Mac

- **iPhone:** I Safari tryk **Del** → **Føj til hjemmeskærm**. PWA'er som WASudoku og Bare Sudoku (web) åbner så i fuld skærm og virker offline efter første indlæsning.
- **Mac:** I Safari (macOS Sonoma og nyere) vælg **Arkiv** → **Føj til Dock**. Appen åbner så i sit eget vindue.
- **Pas på:** Safari kan slette lokalt gemte data fra sider, du ikke har besøgt i længere tid. Det gælder igangværende spil og statistik. Brug appens eksport, hvis den har en.

---

## 6. Kilder

- SwiftSuDoKu: [App Store](https://apps.apple.com/md/app/swiftsudoku/id6478028597) · [GitHub](https://github.com/rasmuslos/SwiftSuDoKu)
- Sydoku: [App Store](https://apps.apple.com/us/app/sydoku/id6757092693)
- Sven's SudokuPad: [App Store](https://apps.apple.com/us/app/svens-sudokupad/id1570622073) · [Web](https://sudokupad.app)
- Sudoku Exchange: [sudokuexchange.com](https://sudokuexchange.com) · [GitHub](https://github.com/grantm/sudoku-web-app)
- Bare Sudoku: [baresudoku.com](https://baresudoku.com/) · [Web-kode](https://github.com/alparslandev/baresudoku-web)
- WASudoku: [wasudoku.h3nc4.com](https://wasudoku.h3nc4.com) · [Solver-dokumentation](https://wasudoku.h3nc4.com/solver/) · [GitHub](https://github.com/h3nc4/WASudoku) · [Docker Hub](https://hub.docker.com/r/h3nc4/wasudoku)
- Super Sudoku: [GitHub](https://github.com/TN1ck/super-sudoku)
- Sudoku.coach: [Product Hunt](https://www.producthunt.com/p/sudoku-coach)
- HoDoKu: [hodoku.sourceforge.net](https://hodoku.sourceforge.net/) · [Sudopedia](https://sudopedia.sudocue.net/index.php/HoDoKu)
- Snyder Notation: [Sudoku Bliss-guide](https://sudokubliss.com/guides/snyder-notation)
