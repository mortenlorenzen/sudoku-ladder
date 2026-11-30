# Opfølgning: Udfyld kandidater som lille knap – validering

| Krav | Test | Fil |
|---|---|---|
| Placering under 9, én kolonne bred | Knappens x og bredde svarer til 9's | `tests/browser/layout.spec.mjs` |
| N7 | Alle knapper ≥ 44×44, også ved 320 px | `tests/browser/layout.spec.mjs` |
| N8 | axe-tjekket i begge temaer | `tests/browser/a11y.spec.mjs` |
| F10, F13 | Uændrede tests af udfyld og fortryd | `tests/browser/notes.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
