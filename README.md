# Sudoku Ladder

En sudoku-app i browseren, der træner progression i stedet for sværhedsgrad: fra rent bræt uden noter, over Snyder Notation, til fulde kandidater. Den kører offline på iPhone og Mac uden backend og uden konto.

## Status (december 2026)

**Hvad har vi lavet.** En sudoku-app, der virker offline på telefon og computer og er nem at dele: det er bare et link. Den har 3 × 300 opgaver, én bank pr. fase. Ved siden af ligger en bog på engelsk ([docs/book/](docs/book/)) med teori og praksis om at skabe gode sudokuer til forskellige spillerprofiler. Et kort paper på engelsk til spillerne, [Sudokus that feel good](paper.qmd), ligger i appen.

**Hvad er vi i gang med.** Byggetrin 8 (deling af enkelte opgaver, egne opgaver, statistik) er bevidst udskudt. Fokus er nu sudokuer, der føles gode at spille, målrettet forskellige spillerprofiler.

**Hvad vil vi lave.**
- Nye opgaver efter bogens analyse, hvor målretning tæller mere end mængde.
- Flere opgavebøger i appen, fx én pr. spillerprofil.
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
