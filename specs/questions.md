# Spørgsmål og egne valg

Uafklarede ting og valg, som en thread selv har truffet, med begrundelse (PRD 11.2). Ejeren gennemgår dem løbende (PRD 11.3).

## Byggetrin 1

- **CI-checket `test` er ikke påkrævet i rulesettet endnu.** PRD 11.4 punkt 3 siger, at det kan gøres påkrævet efter byggetrin 1. Det kræver ejerens adgang til repo-indstillingerne: Settings → Rules → `protect-main` → "Require status checks to pass" → tilføj `test`.
- **Sidens titel "Sudoku Ladder" står i `_quarto.yml` og `index.qmd`, ikke i sprogfilen.** Det er produktets navn og oversættes ikke, ligesom teknikkernes navne (N10). Al øvrig tekst ligger i `i18n/da.json`.
