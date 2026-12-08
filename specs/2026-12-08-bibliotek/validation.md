# Biblioteket – validering

| Krav | Test | Fil |
|---|---|---|
| Kataloget, bøgernes størrelse, id'er og felter | Kataloget og bøgerne læses | `tests/unit/library.test.mjs` |
| Én løsning, samme vurdering, opskrifterne | Banktesten og `rungOf()` pr. opgave | `tests/unit/library.test.mjs` |
| Unikke id'er og givne tal | `checkBooks` og et sæt af givne tal | `tests/unit/library.test.mjs` |
| Lager, hentning og links | `createLibraryStore`, `storedBooks`, `fetchLibraryBook`, `bookParam` | `tests/unit/library.test.mjs` |
| Ikke cachet på forhånd | `cacheList` udelader `data/library/` | `tests/unit/progress.test.mjs` |
| Tælling kun på det udgivne site, DNT/GPC, én gang pr. besøg | `createCounter` | `tests/unit/library.test.mjs` |
| Bibliotek, "Hent", offline, fejl, `?bog=`, link | Playwright | `tests/browser/library.spec.mjs` |
| Ingen fremmede værter uden for det udgivne site | N3/N4 | `tests/browser/privacy.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
