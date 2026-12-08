# Om-siden – validering

| Krav | Test | Fil |
|---|---|---|
| O1, O2 | `lang="da"`, titlen, de tre første `h2`, ordene for profiler, faser, Biblioteket og Øvebogen | `tests/browser/om.spec.mjs` |
| O3 | Regler og "ingen cookies" på Om-siden; `#sudoku, #about` findes ikke på forsiden | `tests/browser/om.spec.mjs`, `tests/browser/picker.spec.mjs` (1.3) |
| O4 | Tre links med `om.html`; `#profiler` er i synsfeltet | `tests/browser/om.spec.mjs` |
| O5 | Gennemlæsning: ingen tal for tærskler, filtre eller generatorindstillinger | manuel |
| N3, N4 | Privatlivstesten kører på alle sider i `_site` | `tests/browser/privacy.spec.mjs` |
| N8 | axe i begge temaer med "Teknikken bag" åben | `tests/browser/om.spec.mjs` |
| N10 | Brugte nøgler findes; ubrugte er fjernet | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
