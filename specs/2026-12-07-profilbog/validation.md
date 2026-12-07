# Profilbogen "Find din profil" – validering

| Krav | Test | Fil |
|---|---|---|
| Antal, id'er, rækkefølge, felter | Bogen læses og tælles | `tests/unit/profile-book.test.mjs` |
| Én løsning, samme vurdering | Banktesten på bogen | `tests/unit/profile-book.test.mjs` |
| Opskrifterne og Klatrerens trin | `rungOf()` pr. opgave | `tests/unit/profile-book.test.mjs` |
| Forskelle mellem profilerne, symmetri, on-ramp | Følelsesmålene pr. profil | `tests/unit/profile-book.test.mjs` |
| Symmetrisk gravning | `carveProfile` med `symmetric` | `tests/unit/profile-book.test.mjs` |
| Bogen i appen | Bogknapper og profilfilter | `tests/browser/books.spec.mjs`, `tests/browser/picker.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
