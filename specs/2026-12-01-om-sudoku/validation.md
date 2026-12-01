# Opfølgning: kortere noteformer og "Om Sudoku" – validering

| Krav | Test | Fil |
|---|---|---|
| Udfyld kandidater | Forklaringen nævner "Udfyld kandidater", "fase 3" og "Fortryd" | `tests/browser/picker.spec.mjs` |
| Om Sudoku | Tre lukkede bokse med de tre titler; reglerne nævner række, kolonne og blok | `tests/browser/picker.spec.mjs` |
| Rækkefølge | `#sudoku` står efter `#filters-help` og før `#about` | `tests/browser/picker.spec.mjs` |
| HTML-side | `#about` indeholder "statisk HTML-side" | `tests/browser/picker.spec.mjs` |
| N8, N10 | axe-tjekket og i18n-testen | `tests/browser/a11y.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
