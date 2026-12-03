# Opfølgning: løste opgaver og gennemgang som liste – validering

| Krav | Test | Fil |
|---|---|---|
| Piller og listens trin | `reviewTechniques`, `reviewIndexes` | `tests/unit/ladder.test.mjs` |
| Liste, valg af trin, filter og pile | F19-testen | `tests/browser/hints.spec.mjs` |
| Løst opgave vises løst; Spil forfra; nyt spil fortsætter | F20-testene | `tests/browser/progress.spec.mjs` |
| 44 px rækker, ingen vandret rulning | Gennemgangen ved 320 px | `tests/browser/layout.spec.mjs` |
| N8, N10 | axe-tjekket og i18n-testen | `tests/browser/a11y.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
