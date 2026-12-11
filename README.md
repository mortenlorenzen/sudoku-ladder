# Sudoku Ladder

En sudoku-app i browseren, der træner progression i stedet for sværhedsgrad: fra rent bræt uden noter, over Snyder Notation, til fulde kandidater. Den kører offline på iPhone og Mac uden backend og uden konto.

## Status (december 2026)

**Hvad har vi lavet.**
- En sudoku-app, der virker offline på telefon og computer og er nem at dele: det er bare et link.
- Appen findes på dansk og engelsk. Sproget følger browseren, og "DA"/"EN" i toppen skifter.
- En ny spiller starter i "Find din profil" med 28 opgaver til seks spillerprofiler.
- Spillerens bøger står på en reol, "Mine bøger", og hver bog viser sine faser og sin status (ikke startet, i gang, løst).
- De 3 × 300 opgaver ligger som "Øvebogen" i Biblioteket, hvor man kan filtrere efter fase og teknik.
- Biblioteket har tolv bøger med 30 opgaver hver, to pr. profil. De hentes, når spilleren trykker "Hent", og kan deles med et link (`?bog=expert`).
- Et kort paper til spillerne er appens Om-side: [Sudokuer, der føles gode](om.qmd) på dansk og [Sudokus that feel good](about.qmd) på engelsk.
- Ved siden af ligger en bog på engelsk ([docs/book/](docs/book/)) med teori og praksis om at skabe gode sudokuer til forskellige spillerprofiler.

**Hvad er vi i gang med.**
- Sudokuer, der føles gode at spille, målrettet spillerprofiler: profilbogen skal afprøves og kalibreres med rigtigt spil.
- Byggetrin 8 (deling af enkelte opgaver, egne opgaver, statistik) er bevidst udskudt.

**Hvad vil vi lave.**
- Nye opgaver efter bogens analyse, hvor målretning tæller mere end mængde.
- Måle efterspørgslen efter bibliotekets bøger med anonym tælling (GoatCounter, sudoku-ladder.goatcounter.com).
- Flere spillere og en god spiloplevelse, der får dem til at komme igen.

Kravene står i [docs/sudoku-app-prd.md](docs/sudoku-app-prd.md), og fremdriften i [specs/roadmap.md](specs/roadmap.md).

| Dokument | Indhold |
|---|---|
| [docs/sudoku-app-prd.md](docs/sudoku-app-prd.md) | Product requirements for byggetrin 1–8 |
| [docs/sudoku-teknikker.md](docs/sudoku-teknikker.md) | Løsningsmetoden a–g, som appen bygger på |
| [docs/sudoku-app-landskab.md](docs/sudoku-app-landskab.md) | Eksisterende sudoku-apps og arkitekturer (baggrund) |

MIT-licens, © 2026 Morten Lorenzen. Se `LICENSE`.

## Udvikling

```bash
npm ci
npx playwright install --with-deps webkit
./run-tests.sh
```

Kræver Node 22+ og Quarto 1.11.9. Se `CLAUDE.md`.
