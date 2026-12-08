# Øvebogen – validering

| Krav | Test | Fil |
|---|---|---|
| Ø1, Ø2 | Første besøg (tomt lager): "Find din profil" er åben, ét omslag; "Åbn" på Øvebogen åbner den med teknikfilter, og den står der efter genindlæsning | `tests/browser/library.spec.mjs` |
| Ø2 | Bibliotekets titler starter med "Øvebogen" og knappen "Åbn" | `tests/browser/library.spec.mjs` |
| Ø3 | Med aktuel opgave `p0001` åbner appen i Øvebogen (alle eksisterende browsertests) | `tests/browser/*.spec.mjs` |
| Ø4 | `.sl-shelve` i Øvebogen, ikke i "Find din profil" | `tests/browser/library.spec.mjs` |
| Data | `profiles` står først; `ladder` har `shelf: "library"`, titlen "Øvebogen" og en kort linje på højst 30 tegn | `tests/unit/books.test.mjs` |
| Ø5 | `onSeen` tæller kun id'er fra `data/library.json` | gennemlæsning af `js/app.js` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
