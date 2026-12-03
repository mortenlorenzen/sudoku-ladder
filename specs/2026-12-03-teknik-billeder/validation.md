# Opfølgning: teknikkerne som billeder – validering

| Krav | Test | Fil |
|---|---|---|
| Lukket boks, tre faner, piletaster | Fanerne er skjulte før klik, har teksten "Fase 1"–"Fase 3", og ArrowRight flytter valg og fokus | `tests/browser/picker.spec.mjs` |
| Knap og billeder pr. teknik | For hver fane og knap: 1–3 SVG'er og en tekst på 20–160 tegn; rækkefølgen og navnene svarer til opgavevælgerens knapper | `tests/browser/picker.spec.mjs` |
| Billederne er rigtige | Én post pr. tag i 4.1.2's rækkefølge og fase; lovlige givne tal; noter passer; trækket (hidden, naked, Snyder, stablede par, pointing, box-line, nøgne og skjulte par/tripler, X-Wing) følger af billedet | `tests/unit/technique-figures.test.mjs` |
| iPhone-bredde | Billedrækken har ingen vandret overflow i `iphone-webkit` | `tests/browser/picker.spec.mjs` |
| Ingen bogstaver | Eksisterende tjek af "(a"–"(g" | `tests/browser/picker.spec.mjs` |
| N8 | axe i lyst og mørkt tema med Fase 3 og Naked Pair åben | `tests/browser/a11y.spec.mjs` |
| N3, N4, N10 | Privatlivstesten og i18n-testen | `tests/browser/privacy.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
