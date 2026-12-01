# Opfølgning: lettere teknik-tekster – validering

| Krav | Test | Fil |
|---|---|---|
| Fase 1 uden noter | Fase 1-punktet indeholder "uden noter og kandidater" | `tests/browser/picker.spec.mjs` |
| Eksempler | Pointing og Box-Line indeholder "Eksempel: i en" | `tests/browser/picker.spec.mjs` |
| Udfyld kandidater | Forklaringen nævner "fase 3" og "Fortryd" | `tests/browser/picker.spec.mjs` |
| Ingen bogstaver | Eksisterende tjek af "(a"–"(g" | `tests/browser/picker.spec.mjs` |
| N8, N10 | axe-tjekket og i18n-testen | `tests/browser/a11y.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
