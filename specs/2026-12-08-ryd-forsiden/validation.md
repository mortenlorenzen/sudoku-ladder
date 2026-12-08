# Ryd forsiden – validering

| Krav | Test | Fil |
|---|---|---|
| R1, R2 | `.sl-tagline` er skjult, til "Noteformer og faser" åbnes, og står som første linje i `#guide` | `tests/browser/picker.spec.mjs` (1.3), `tests/browser/header.spec.mjs` |
| R3 | `.sl-header-about` har teksten "Om", `href="paper.html"` og højde ≥ 44 px | `tests/browser/header.spec.mjs` |
| R4 | Sidens rækkefølge målt med `getBoundingClientRect` | `tests/browser/picker.spec.mjs` (1.3) |
| R5 | Tre `details` under `#help`, lukkede, med de tre titler | `tests/browser/picker.spec.mjs` (1.3) |
| R6 | Import i en ny browser viser "Erstat/Annullér" uden at åbne Hjælp først | `tests/browser/progress.spec.mjs` |
| R7 | Ingen vandret scroll ved 320 px | `tests/browser/layout.spec.mjs` |
| N8 | axe uden fejl i begge temaer | `tests/browser/a11y.spec.mjs` |
| N10 | Nye nøgler `header.about` og `help.title` findes i sprogfilen | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
