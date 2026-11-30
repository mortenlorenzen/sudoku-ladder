# Byggetrin 5: Noter – validering

| Krav | Test | Fil |
|---|---|---|
| F7 | Et felt får Snyder-noter for 2, 4 og 9 ved siden af kandidater; alle tre former virker fra start. På brættet: to Snyder-noter og én kandidat i samme felt | `tests/unit/notes.test.mjs`, `tests/browser/notes.spec.mjs` |
| F8 (fase 2) | `snyderPlaces()` ligger altid inden for kandidaterne og beholder løsningens tal; et Snyder-par på én linje er en mur; to ens par giver Hidden Pair; stablede par i en blok-søjle og (transponeret) i en blok-række | `tests/unit/notes.test.mjs` |
| F8 | Note på en af to pladser: ingen markering. Note uden for pladserne, for et tal med 6 pladser og for et tal, der allerede står i blokken: brud. Note på eneste plads: påmindelse. Fase 2 tæller: 5 med tre pladser efter tallene, men to efter fase 2, passerer; 7 med to pladser efter tallene, men én efter Hidden Pair'et 1/4, giver påmindelse og brud. Brugerens egne noter ændrer intet. Noten skrives, også når den bryder reglen | `tests/unit/notes.test.mjs` |
| F8 (bræt) | Slået til som standard; brud og påmindelse har klasse, stiplet/fuld ramme og tekst i `aria-label`; slået fra forsvinder markeringerne, og noterne bliver | `tests/browser/notes.spec.mjs` |
| F9 | Pen-tal i det ene felt af et par skubber til det andet; næste handling, fortryd, gentag og slet fjerner skubbet; tre felter med noten, et tal uden for parret eller et par for et andet tal giver intet skub. På brættet: stiplet ramme og tekst, som bliver ved valg af feltet og forsvinder ved næste tal | `tests/unit/notes.test.mjs`, `tests/browser/notes.spec.mjs` |
| F10 | Alle tomme felter får kandidaterne fra de placerede tal (også Pen); gamle kandidater erstattes; Snyder-noter og felter med Pen-tal røres ikke; én fortryd; en gentagen udfyldning er ingen handling. På brættet: 51 felter fyldt, én fortryd tømmer dem | `tests/unit/notes.test.mjs`, `tests/browser/notes.spec.mjs` |
| F10a | Pen 4 fjerner 4 fra kandidaterne i række, kolonne og blok og fra Snyder-noten i blokken, men ikke fra Snyder-noter uden for blokken; én fortryd giver alt tilbage; at fjerne et Pen-tal rydder intet | `tests/unit/notes.test.mjs`, `tests/browser/notes.spec.mjs` |
| N8 | axe og direkte kontrastmåling med brud, påmindelse, skub og udfyldte kandidater på brættet, lyst og mørkt tema | `tests/browser/a11y.spec.mjs` |
| F14 (layout) | 16 knapper ≥ 44×44 (ny: "Udfyld kandidater"), som spænder over rækken under talblokken | `tests/browser/layout.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
