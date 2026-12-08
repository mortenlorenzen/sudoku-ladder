# Læg tilbage i Biblioteket – validering

| Krav | Test | Fil |
|---|---|---|
| L1 | `.sl-shelve` findes i Nybegynder, ikke i den indbyggede bog | `tests/browser/library.spec.mjs` |
| L2, L4 | Omslaget forsvinder, også efter genindlæsning, og kommer igen med "Åbn"; opgaven er stadig "i gang" | `tests/browser/library.spec.mjs` |
| L3 | `createShelfStore` husker valget for sig, så bogens opgaver i bibliotekets lager er urørte; den kaster aldrig | `tests/unit/library.test.mjs` |
| L5 | Bogens række siger "Biblioteket igen" og viser "Åbn" | `tests/browser/library.spec.mjs` |
| N8 | axe i begge temaer | `tests/browser/a11y.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
