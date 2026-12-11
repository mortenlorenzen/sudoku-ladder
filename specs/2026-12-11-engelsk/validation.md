# Engelsk version – validering

| Krav | Test | Fil |
|---|---|---|
| E1 | Samme nøgler og pladsholdere; teknikkernes navne ens | `tests/unit/i18n.test.mjs` |
| E2 | `locale: en-GB` giver engelsk forside og links til `about.html`; `pickLanguage`/`chooseLanguage` | `tests/browser/language.spec.mjs`, `tests/unit/i18n.test.mjs` |
| E3 | Kontakten skifter begge veje, huskes efter reload, og et skrevet tal bliver stående | `tests/browser/language.spec.mjs` |
| E4 | `lang="en"`, titel, de tre første `h2`, `#profiles` i synsfeltet, links mellem siderne | `tests/browser/language.spec.mjs` |
| E5 | Bredder 320–768 px i begge sprog | `tests/browser/language.spec.mjs`, `tests/browser/layout.spec.mjs` |
| E6 | Engelske tekster i `data/books.json` og `data/library.json` | `tests/unit/i18n.test.mjs` |
| N3, N4, N8 | Privatlivstesten på alle sider; axe på `about.html` i begge temaer og på forsiden | `tests/browser/privacy.spec.mjs`, `tests/browser/language.spec.mjs`, `tests/browser/header.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
