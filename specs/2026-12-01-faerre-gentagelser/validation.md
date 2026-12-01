# Opfølgning: færre gentagelser – validering

| Krav | Test | Fil |
|---|---|---|
| Faser ét sted | Tre linjer i `#guide` med "Fase 1 · Pen", "Fase 2 · Snyder", "Fase 3 · Kandidater"; `#filters-help` har én `<details>` | `tests/browser/picker.spec.mjs` |
| Læs mere | Nævner Snyder-tjek, "Udfyld kandidater", "fase 3", "Fortryd" og "Gennembrud" | `tests/browser/picker.spec.mjs` |
| Om Sudoku | "logisk puslespil" i "Hvad er Sudoku?" | `tests/browser/picker.spec.mjs` |
| N8, N10 | axe-tjekket og i18n-testen | `tests/browser/a11y.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
