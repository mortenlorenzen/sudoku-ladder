# Kompakt bibliotek – validering

| Krav | Test | Fil |
|---|---|---|
| K1, K4 | Knappen står til højre for titlen, ≥ 44 px; bibliotekets bredde ≤ brættets eller 480 px; seks bøger under 6 × 80 px | `tests/browser/library.spec.mjs` |
| K2 | `short.da` findes og er højst 30 tegn | `tests/unit/library.test.mjs` |
| K3 | Ingen `.sl-library-copy`; `?bog=improver` åbner Klatrer | `tests/browser/library.spec.mjs` |
| K5 | `libraryOrder` samler bøger med samme profil | `tests/unit/library.test.mjs` |
| N8 | axe i begge temaer | `tests/browser/a11y.spec.mjs` |
| N10 | Alle brugte nøgler findes | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
