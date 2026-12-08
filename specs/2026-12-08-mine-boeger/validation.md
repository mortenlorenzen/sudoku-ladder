# Mine bøger – validering

| Krav | Test | Fil |
|---|---|---|
| M1 | `.sl-picker` har `h2`, `.sl-shelf` og `.sl-book` i den rækkefølge | `tests/browser/picker.spec.mjs` (1.3) |
| M2, M3 | Omslaget er højere end bredt, ≥ 44 px, viser "0/3" og bliver "1/3" med en streg på ca. 33 % efter en løst opgave; navnet er "Testbog 0/3 løst" | `tests/browser/books.spec.mjs` |
| M4 | `aria-pressed` skifter mellem omslag | `tests/browser/books.spec.mjs`, `tests/browser/library.spec.mjs` |
| M5 | Øvebogen har filtre, en profilbog har ingen | `tests/browser/books.spec.mjs` |
| M6 | `.sl-cover-add` peger på `#library` | `tests/browser/books.spec.mjs` |
| M7 | Ingen vandret scroll ved 320 px | `tests/browser/layout.spec.mjs` |
| N8 | axe i begge temaer | `tests/browser/a11y.spec.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
