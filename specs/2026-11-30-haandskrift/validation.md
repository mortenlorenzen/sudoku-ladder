# Opfølgning: mine tal i håndskrift – validering

| Krav | Test | Fil |
|---|---|---|
| Fra som standard, skriften hentes ikke | Afkrydsningen er tom, Pen-tal bruger ikke skriften, ingen skrift er indlæst | `tests/browser/handwriting.spec.mjs` |
| Kun Pen-tal i håndskrift | Pen-tal har `SL Hand`, givne tal ikke | `tests/browser/handwriting.spec.mjs` |
| Egen oprindelse | Skriften indlæses, og alle woff2-forespørgsler går til sitets oprindelse; N3/N4-testen er uændret grøn | `tests/browser/handwriting.spec.mjs`, `tests/browser/privacy.spec.mjs` |
| Huskes (F20) | Efter genindlæsning er afkrydsningen og klassen der stadig | `tests/browser/handwriting.spec.mjs` |
| Lageret spærret | `loadSetting`/`saveSetting` giver standardværdien og kaster ikke | `tests/unit/settings.test.mjs` |
| N8 | axe og kontrasttesten i `tests/browser/a11y.spec.mjs` | `tests/browser/a11y.spec.mjs` |
| N10 | i18n-testen finder `board.settings.handwriting` | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
