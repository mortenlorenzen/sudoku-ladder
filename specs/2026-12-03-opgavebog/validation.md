# Opfølgning: opgaveafsnittet som en opgavebog – validering

| Krav | Test | Fil |
|---|---|---|
| Statusfilter | `filterPuzzles` med `status` og `statusOf` | `tests/unit/bank.test.mjs` |
| I gang og dato | `isStarted`, `solvedAt`, `isPlaying` | `tests/unit/progress.test.mjs` |
| Bog-look | Titel, undertitel, anden baggrund end siden, `aria-label` på fase-knapper | `tests/browser/picker.spec.mjs` |
| Status i browseren | Et tal gør opgaven "i gang", også efter genindlæsning; filtrene viser den | `tests/browser/picker.spec.mjs` |
| Dato | Løst opgave viser "✓ løst" og dagens dato | `tests/browser/picker.spec.mjs` |
| Mindre knapper | Filtrene fylder under halvdelen af 390 × 664; knapper ≥ 30 px, rækker ≥ 44 px | `tests/browser/layout.spec.mjs` |
| Snyder | "Læs mere" nævner Thomas Snyder | `tests/browser/picker.spec.mjs` |
| N8, N10 | axe-tjekket og i18n-testen | `tests/browser/a11y.spec.mjs`, `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
