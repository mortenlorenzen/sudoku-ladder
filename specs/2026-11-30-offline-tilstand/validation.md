# Byggetrin 7: Offline og tilstand – validering

| Krav | Test | Fil |
|---|---|---|
| N1 (færdig når) | Spil et tal, vent på service workeren, gå offline (tjek: en fil uden for cachen kan ikke hentes), genindlæs: brættet, tallet og opgavelisten er der; `?p=…` og `index.html` åbner også offline | `tests/browser/offline.spec.mjs` |
| N1 (ny version) | En kopi af sitet på egen port; ingen banner ved første besøg; en ændret `sw.js` giver "Ny version – genindlæs"; tryk genindlæser, og kun den nye cache er tilbage | `tests/browser/offline.spec.mjs` |
| N1 (filliste) | `_site/sw.js` har version og en filliste lig med alle filer i `_site` (undtagen `sw.js`), som alle findes; post-render giver ny version, når en fil ændres, og nægter at skrive to gange | `tests/browser/offline.spec.mjs`, `tests/unit/progress.test.mjs` |
| N2 | Manifestet kan parses; ikonerne er PNG i de angivne størrelser; `apple-touch-icon` er 180×180 PNG | `tests/browser/offline.spec.mjs` |
| N5 | Appens egne filer < 1 MB, alt cachet < 3 MB | `tests/browser/offline.spec.mjs` |
| F20 | Tal, Snyder-noter, kandidater, noteform, Snyder-tjek, Vis fejl, håndskrift og hint på niveau 2 er der efter genindlæsning; fortryd-historikken virker; tid, hints og notationsniveau er gemt | `tests/browser/progress.spec.mjs` |
| F20 | Sidste opgave genåbnes; et uløst spil fortsætter, når opgaven vælges igen; en løst opgave er løst og markeret efter genindlæsning, og at vælge den igen starter forfra | `tests/browser/progress.spec.mjs` |
| F20 | Ur, gem/læs af et spil med historik, afvisning af spil, der ikke passer, lager, der fejler | `tests/unit/progress.test.mjs` |
| F21 | Eksport giver en fil med `schema_version: 1`; import i en ny browser viser opsummering; Annullér ændrer intet; Erstat henter spil og indstillinger | `tests/browser/progress.spec.mjs` |
| F21 | Ugyldig JSON, ukendt `schema_version` og et ødelagt spil afvises uden ændringer i localStorage | `tests/browser/progress.spec.mjs`, `tests/unit/progress.test.mjs` |
| F21 | Påmindelse efter en løsning uden eksport, væk efter eksport; vises kun med en løsning efter en eksport over 14 dage gammel | `tests/browser/progress.spec.mjs`, `tests/unit/progress.test.mjs` |
| F23 (data) | Notationsniveau stiger med Snyder, kandidater og Udfyld kandidater og falder ikke ved sletning; hintniveauer pr. hint | `tests/unit/progress.test.mjs` |
| N8 | axe i lyst og mørkt tema med påmindelse, "Ny version"-knap og importbekræftelse | `tests/browser/a11y.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
