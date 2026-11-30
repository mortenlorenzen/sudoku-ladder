# Sudoku Ladder

En sudoku-app i browseren, der træner progression i stedet for sværhedsgrad: fra rent bræt uden noter, over Snyder Notation, til fulde kandidater. Den kører offline på iPhone og Mac uden backend og uden konto.

Status: byggetrin 7 af 8 (offline, gemt fremskridt, eksport og import). Kravene står i [docs/sudoku-app-prd.md](docs/sudoku-app-prd.md), og fremdriften i [specs/roadmap.md](specs/roadmap.md).

| Dokument | Indhold |
|---|---|
| [docs/sudoku-app-prd.md](docs/sudoku-app-prd.md) | Product requirements, det eneste input til byggeriet |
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
