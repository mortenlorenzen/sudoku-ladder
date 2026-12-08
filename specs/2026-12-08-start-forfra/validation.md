# Start forfra – validering

| Krav | Test | Fil |
|---|---|---|
| S1, S2 | `clearAll` rydder tal og noter, givne tal står, ét fortryd-trin, `undo` henter alt; intet sker på en løst opgave | `tests/unit/board-model.test.mjs` |
| S3 | Knappen er skjult og deaktiveret uden indtastninger, synlig efter et træk, ≥ 44 px, på linje med `#puzzle-info` | `tests/browser/board.spec.mjs` |
| S4 | Statuslinjen nævner Fortryd efter tryk og er tom efter Fortryd | `tests/browser/board.spec.mjs` |
| S5 | Efter genindlæsning er brættet stadig tomt | `tests/browser/board.spec.mjs` |
| N7, N8 | Layout ved 320 px og axe i begge temaer | `tests/browser/layout.spec.mjs`, `tests/browser/a11y.spec.mjs` |
| N10 | `board.clear` og `board.cleared` findes | `tests/unit/i18n.test.mjs` |

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
