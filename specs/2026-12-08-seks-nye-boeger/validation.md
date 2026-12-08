# Seks nye bøger – validering

| Krav | Test | Fil |
|---|---|---|
| B1, B2 | Katalogets id'er, filer, antal, felter og titler | `tests/unit/library.test.mjs` |
| B3 | Banktest (én løsning, samme vurdering), opskriften pr. trin, symmetri kun for Æstet | `tests/unit/library.test.mjs` |
| B4 | `checkBooks` på alle bøger og unikke givne tal | `tests/unit/library.test.mjs` |
| B5 | Bibliotekets titler: "Øvebogen", "Nybegynder", "Nybegynder 2", … | `tests/browser/library.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
