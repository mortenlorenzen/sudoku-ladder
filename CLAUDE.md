# CLAUDE.md – Sudoku Ladder

Sudoku i browseren, der træner progression (ingen noter → Snyder → fulde kandidater). Statisk Quarto-site på GitHub Pages, al logik i JavaScript i browseren, ingen backend.

## Eneste input

`docs/sudoku-app-prd.md` er eneste input. Afsnit 11 gælder, hvor PRD'en er uenig med sig selv. `docs/sudoku-teknikker.md` beskriver metoden a–g, `docs/sudoku-app-landskab.md` er baggrund.

## Test

```bash
./run-tests.sh                        # node --test + quarto render + Playwright (WebKit)
SKIP_BROWSER_TESTS=1 ./run-tests.sh   # kun node --test, hvis Quarto eller WebKit mangler
```

Kør `./run-tests.sh` eksplicit før hver PR, og skriv resultatet i PR-beskrivelsen. Kunne browsertestene ikke køre, så skriv det; så afgør CI-checket `test` dem.

Kræver Node 22+, Quarto 1.11.9 og `npx playwright install --with-deps webkit`.

## Struktur

| Sti | Indhold |
|---|---|
| `index.qmd`, `_quarto.yml` | Quarto-sitet (standardtema, ingen eksterne skrifttyper) |
| `om.qmd`, `about.qmd` | Om-siden på dansk ("Sudokuer, der føles gode") og engelsk ("Sudokus that feel good"), linket fra "Om"/"About" i toppen, footeren og Biblioteket på brugerens sprog, og fra hinanden. Paperet til spillerne med profilerne først, fortællingen fra bogen uden opskrifter, samt "Ny i Sudoku?" og "Om Sudoku Ladder". Appen er på dansk og engelsk; bogen i `docs/book/` er på engelsk |
| `js/` | ES-moduler uden afhængigheder. `i18n.js` henter sprogfilen, `language.js` er sprogkontakten i toppen (DA/EN, gemt valg, ellers browserens sprog), `board.js` er brættet (tilstand og noteregler i `board-model.js`, taster i `keys.js`). `sudoku.js` er solveren (fase 1–3, a–g), `rate()` og `countSolutions()`. `hints.js` er hint-motoren og gennemgangens trin (ren logik), `review.js` gennemgangen efter løsning (DOM). `settings.js` gemmer indstillinger i localStorage. `progress.js` er gemt fremskridt, ur og eksportfil (ren logik), `backup.js` eksport/import og påmindelse (DOM), `offline.js` registrerer service workeren. `theme.js` er temakontakten i toppen, `celebrate.js` det tilfældige dyr ved løst opgave. `technique-figures.js` er data til teknikkernes billeder (ren logik), `techniques.js` tegner faner og SVG-billeder (DOM) |
| `js/bank.js`, `js/books.js`, `js/picker.js` | Filter og sortering (ren logik), indlæsning og tjek af bøgerne, og opgavebogen med bogknapper (DOM) |
| `js/library.js`, `js/library-view.js`, `js/count.js` | Biblioteket: katalog, hentning, lager i localStorage og `?bog=`-links (ren logik), sektionen "Bibliotek" (DOM), og anonym GoatCounter-tælling (site-kode `sudoku-ladder`, tæller kun på `mortenlorenzen.github.io`) |
| `scripts/generate-puzzles.mjs` | Genererer `data/puzzles.json` med fast seed, 300 pr. fase: `node scripts/generate-puzzles.mjs` (tilføjer kun; `--fresh` starter forfra; ca. 3½ min.) |
| `scripts/feel.mjs`, `scripts/generate-profile-book.mjs` | Følelsesmål (bogens kap. 7.5) og profilernes opskrifter (kap. 10); generatoren til profilbogen `data/books/profiles.json`: `node scripts/generate-profile-book.mjs` (ca. 30 s) |
| `data/puzzles.json` | Opgavebanken (F1), committet. Banktesten i `tests/unit/bank.test.mjs` vurderer den igen |
| `data/library.json`, `data/library/` | Bibliotekets katalog (følger med appen) og to bøger pr. profil med 30 opgaver hver, fx `expert.json` og `expert-2.json` (hentes på "Hent", caches ikke på forhånd). Laves med `node scripts/generate-library.mjs` (ca. 8 min.; én bog: `node scripts/generate-library.mjs expert-2`). Katalogets `phases` pr. bog skal passe med bogens opgaver; ret dem i hånden efter en ny bog (testet i `tests/unit/library.test.mjs`) |
| `data/books.json` | Listen af opgavebøger: fil, titel og beskrivelse pr. sprog, evt. spillerprofiler. Første bog (`profiles`, "Find din profil") åbnes ved første besøg. `ladder` = `data/puzzles.json` er "Øvebogen" med `"shelf": "library"`: den følger med appen, men står i Biblioteket, til spilleren åbner den. Opgave-id'er skal være unikke på tværs af bøger |
| `sw.js`, `manifest.webmanifest`, `head.html`, `icons/` | Offline og installérbar (N1, N2). `scripts/post-render.mjs` skriver filliste og version ind i `_site/sw.js` efter `quarto render`. Ikonerne og logoet (`icons/logo.svg`) laves med `node scripts/make-icons.mjs`. `head.html` sætter også temaet før siden tegnes |
| `fonts/` | Håndskriften Patrick Hand til Pen-tal (SIL OFL 1.1, licens i mappen), selv-hostet |
| `css/board.css` | Brættets stil, lyst og mørkt tema (N8) |
| `i18n/da.json`, `i18n/en.json` | Al tekst i brugerfladen (N10), samme nøgler i begge filer. Ingen tekst direkte i koden: brug `data-i18n="nøgle"` eller `t("nøgle")`; links pr. sprog med `data-i18n-href` |
| `tests/unit/` | `node --test` (ren logik, ingen browser) |
| `tests/fixtures/` | Opgaver med kendt vurdering til solverens tests: `phase1.json` (trin 3) og `ladder.json` (en pr. række i 4.1.2 med hint på fire niveauer, trin 6) |
| `tests/browser/` | Playwright-tests mod `_site`, serveret under `/sudoku-ladder/` af `tests/serve.mjs`, med `locale: "da-DK"`; `language.spec.mjs` tester engelsk |
| `.github/workflows/` | `test.yml` (check `test` på PR) og `build-site.yml` (tests, render, udgiv ved push til `main`) |
| `docs/book/` | Bog på engelsk om teori og metoder til at lave sudokuer (ikke en del af sitet). Eksperimenterne i kapitel 9 kan køres igen med scripts i `docs/book/tools/` |
| `specs/` | Spec-first-dokumenter, se nedenfor |

## Regler

- **Spec-first.** `specs/mission.md`, `specs/tech-stack.md` (med "Decisions log") og `specs/roadmap.md` beskriver helheden. Hvert byggetrin får `specs/ÅÅÅÅ-MM-DD-navn/` med `plan.md`, `requirements.md` og `validation.md`. Spec og kode ændres sammen.
- Uafklarede ting og egne valg med begrundelse skrives i `specs/questions.md`. Tekniske valg, PRD'en ikke nævner, skrives i "Decisions log" i `specs/tech-stack.md`.
- Efter hvert byggetrin skrives én linje i `specs/retro.md`.
- Statussen i `README.md` ("Hvad har vi lavet", "Hvad er vi i gang med", "Hvad vil vi lave") skrives som punktliste (ejerens ønske).
- **Ét byggetrin ad gangen:** én thread, én branch, én PR. Merge selv med squash, når `./run-tests.sh` og CI-checket `test` er grønne, og vent på, at `build-site.yml` på `main` er grøn.
- **Brug `gh api` (REST), ikke `gh pr`.** Skyens GitHub-proxy afviser GraphQL.
- Sprog: specs og `CLAUDE.md` på dansk. Ny tekst i brugerfladen skrives i både `i18n/da.json` og `i18n/en.json`. Kode, kommentarer og commit-beskeder på engelsk.
- Privatliv og offline (N1, N3, N4): kun filer fra sitets egen oprindelse. Ingen CDN'er, Google Fonts, OJS-`import`/`require` af npm-biblioteker eller cookies. Browsertesten i `tests/browser/privacy.spec.mjs` fejler ellers.
- Alle stier i sitet er relative. Sitet ligger under `/sudoku-ladder/`.
- Egen kode, MIT (N9). Ingen kode kopieres fra AGPL-projekter som WASudoku og Sudoku Exchange.
