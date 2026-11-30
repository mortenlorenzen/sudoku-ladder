# Opfølgning: forsidens tekst – validering

| Krav | Test | Fil |
|---|---|---|
| Kort tekst over brættet | Taglinen nævner "et trin op" og er under 140 tegn | `tests/browser/picker.spec.mjs` |
| Noteformer under brættet | Tre linjer (Pen, Snyder, Kandidater); "Læs mere" er lukket og viser Snyder-tjek og Udfyld kandidater, når den åbnes | `tests/browser/picker.spec.mjs` |
| Rækkefølge | Bræt, noteformer, opgaver, filterforklaring og footer står i den rækkefølge; vælgerens overskrift står før fasefilteret | `tests/browser/picker.spec.mjs` |
| Filterforklaring uden bogstaver | Tre fasepunkter med navne, teknikknapperne nævnt, ingen "(a"–"(g" | `tests/browser/picker.spec.mjs` |
| Teknikknapper | Hver knap har en forklaring med samme navn, i samme rækkefølge |  `tests/browser/picker.spec.mjs` |
| Om-afsnit | Står før footeren, nævner "ingen cookies" og bankens antal opgaver; teknikken er lukket fra start | `tests/browser/picker.spec.mjs` |
| Footer | Copyright, intet link | `tests/browser/picker.spec.mjs` |
| N3/N4 | Ingen forespørgsler til andre værter | `tests/browser/privacy.spec.mjs` |
| N8 | axe-tjekket i begge temaer | `tests/browser/a11y.spec.mjs` |
| N10 | Alle nøgler findes i sprogfilen | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
