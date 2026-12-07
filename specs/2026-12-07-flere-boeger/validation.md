# Flere opgavebøger – validering

| Krav | Test | Fil |
|---|---|---|
| Listen af bøger, `ladder` først, tekster og profiler findes | `data/books.json` læses og tjekkes | `tests/unit/books.test.mjs` |
| Unikke id'er, kendte profiler | `checkBooks` på de rigtige bøger og på fejlbøger | `tests/unit/books.test.mjs` |
| Profilfilter og rækkefølge | `filterPuzzles` med `profiles`, `sortPuzzles` og `bankProfiles` | `tests/unit/books.test.mjs` |
| Hentes uden cache | `loadBooks` henter listen og hver bog med `no-cache` | `tests/unit/fetch-cache.test.mjs` |
| Én bog som før | Titel, undertitel og 900 opgaver | `tests/browser/picker.spec.mjs` |
| Bogknapper, profilfilter, profiltekst, genindlæsning | En testbog leveret med `page.route` | `tests/browser/books.spec.mjs` |
| Offline, N3, N10 | Eksisterende tests | `tests/browser/offline.spec.mjs`, `privacy.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
