# Paper til spillerne – validering

| Krav | Test | Fil |
|---|---|---|
| Link fra forsiden | `#about .sl-about-paper a` peger på `paper.html`, nævner "paper på engelsk" og åbner paperet | `tests/browser/paper.spec.mjs` |
| Sprog og indhold | `lang="en"`, titlen, de tre faser, de seks profiler og "Find your profile" | `tests/browser/paper.spec.mjs` |
| Tilbage | Linket "Back to the puzzles" fører til brættet | `tests/browser/paper.spec.mjs` |
| N8 | axe uden fejl på paperet i begge temaer | `tests/browser/paper.spec.mjs` |
| N3, N4 | Privatlivstesten kører på alle sider i `_site`, også `paper.html` | `tests/browser/privacy.spec.mjs` |
| N10 | Linkteksten findes i sprogfilen | `tests/unit/i18n.test.mjs` |
| Ingen opskrifter | Gennemlæsning: ingen tal for tærskler, filtre eller generatorindstillinger | manuel |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
