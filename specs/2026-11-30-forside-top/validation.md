# Opfølgning: forsidens top med logo, mørkt tema og fejring – validering

| Krav | Test | Fil |
|---|---|---|
| Logo, navn, værdisætning, én synlig overskrift | Logoet er indlæst, teksten er `app.tagline` | `tests/browser/header.spec.mjs` |
| Logoet svarer til ikonet | `icons/logo.svg` = `iconSvg()` | `tests/unit/header.test.mjs` |
| Kontakten gemmes og vinder over systemet | Klik, genindlæs, skift system | `tests/browser/header.spec.mjs` |
| Uden valg følges systemet | `emulateMedia` skifter tema undervejs | `tests/browser/header.spec.mjs` |
| N8 i valgt mørkt tema | axe uden fejl | `tests/browser/header.spec.mjs` |
| Tilfældigt dyr, aldrig samme to gange | `pickAnimal()` med faste tal og en PRNG | `tests/unit/header.test.mjs` |
| Hvert dyr har emoji og tekst | Nøglerne findes i `i18n/da.json` | `tests/unit/header.test.mjs` |
| Fejring vises, lukkes ved tryk, forsvinder efter 12 s, gentages ikke ved genåbning | Løs opgave, tryk, styret ur, genindlæs | `tests/browser/header.spec.mjs` |
| Faser og teknikker er foldet sammen | Listerne er skjulte, til de åbnes | `tests/browser/picker.spec.mjs` |
| N3/N4, N5 | Uændrede tests | `tests/browser/privacy.spec.mjs`, `tests/browser/offline.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
