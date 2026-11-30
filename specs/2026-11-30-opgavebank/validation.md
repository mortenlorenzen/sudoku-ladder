# Byggetrin 4: Opgavebank – validering

Unit-tests ligger i `tests/unit/bank.test.mjs` (`node --test`). Browsertests ligger i `tests/browser/picker.spec.mjs` og `tests/browser/layout.spec.mjs` (Playwright, WebKit).

| Krav | Test |
|---|---|
| Færdig når | Banken har præcis 300 opgaver, og alle har fase 1. Banktesten nedenfor er grøn |
| 6.1 banktest | Hver opgave vurderes igen med `rate()`, og `solution`, `phase`, `phase_breaks`, `techniques` og `steps` skal være præcis de gemte. Hver opgave har `countSolutions() = 1`. Løsningen bevarer de givne tal og er et gyldigt bræt |
| 6.1 fast seed | Generatoren køres igen fra bunden, og resultatet er tegn for tegn den committede `data/puzzles.json`. Den seedede PRNG giver samme tal to gange |
| 6.1 id'er | Generatoren startet med 10 eksisterende opgaver beholder dem uændret og tilføjer `p0011` og `p0012` uden dubletter. Ved tidsgrænsen returnerer den det, den har, med `complete: false` |
| 6.3 | Hver opgave har præcis datamodellens felter i rækkefølge; id'er er `p0001`, `p0002`, … uden huller; ingen opgave står to gange; `p0001` er eksemplet fra 6.3 med præcis datamodellens værdier; `steps` er antal tomme felter |
| F1 | Browsertest: `data/puzzles.json` serveres fra sitet med 300 opgaver, og brættet åbner `p0001` ("Opgave p0001 · Fase 1 · Hidden Single") |
| F5 sortering | Unit: fase, så `phase_breaks`, så `id`, uden at ændre input. Browser: listen viser alle 300 i den rækkefølge |
| F5 filter | Unit: intet filter, én og flere faser, ét og flere tags (alle skal være der), fase og tags sammen, faser og tags tilbydes efter banken. Browser: Fase 1 og tagget `pointing` giver præcis de opgaver med `pointing`; `pointing` + `naked-single` giver dem med begge; fravalg giver alle 300 igen; et filter uden match viser "Ingen opgaver passer til filteret." (med en lille bank leveret af testen) |
| F5 åbn og marker | Browser: en valgt opgave lægges på brættet og markeres som aktuel; når den spilles færdig, får den "✓ løst" i listen; en ny opgave giver et tomt, uløst bræt uden fortryd-historik |
| F5 tags i banken | Banken har tags `hidden-single`, `near-full-single`, `naked-single`, `pointing` og `box-line`, så tag-filteret kan bruges til træning |
| N5 | `data/puzzles.json` er under 200 KB (ca. 85 KB) |
| N8 | axe-core og kontrasttesten kører på hele siden, også vælgeren, i lyst og mørkt tema. Valgt filter og løst opgave vises også med vægt, kant eller tegn |
| N10 | Alle tekster ligger i `i18n/da.json`, også teknikkernes navne (`technique.<tag>`) for alle tags i tabellen 4.1.2 |
| F14 / N7 | Vælgerens filterknapper og listeknapper er mindst 44×44 CSS-pixels, og siden har ingen vandret rulning ved 320 px |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
