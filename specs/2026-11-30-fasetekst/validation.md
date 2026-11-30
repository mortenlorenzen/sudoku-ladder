# Opfølgning: faser og metoder i teksten – validering

| Krav | Test | Fil |
|---|---|---|
| Intro med Fase 1–3 | Taglinen indeholder "Fase 1", "Fase 2" og "Fase 3" | `tests/browser/picker.spec.mjs` |
| Tre forklaringer under "Opgaver" | Tre punkter med fasernes navne, placeret mellem overskrift og fasefilter | `tests/browser/picker.spec.mjs` |
| Knapperne forklaret | Fase 2-punktet nævner Snyder-tjek, fase 3-punktet Udfyld kandidater | `tests/browser/picker.spec.mjs` |
| Noteform pr. fase, ingen bogstaver | Linjen nævner Pen, Snyder og Kandidater; ingen "(a"–"(g" i forklaringerne | `tests/browser/picker.spec.mjs` |
| N8 | axe-tjekket i `tests/browser/a11y.spec.mjs` dækker den nye tekst | `tests/browser/a11y.spec.mjs` |
| N10 | i18n-testen finder alle nøgler i sprogfilen | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
