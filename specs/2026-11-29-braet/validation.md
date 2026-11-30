# Byggetrin 2: Bræt – validering

| Krav | Test | Fil |
|---|---|---|
| Færdig når | Opgaven fra PRD 6.3 spilles færdig med tastatur (pile + tal, Desktop Safari) og med touch (`tap()` på felter og talknapper, iPhone 13). Brættet melder "Løst!" | `tests/browser/board.spec.mjs` |
| F11 | Valgt felt giver 20 naboer og alle felter med samme tal; et valgt tal fremhæver også noter med tallet | `tests/browser/board.spec.mjs`, `tests/unit/board-model.test.mjs` |
| F12 | Tælleren starter på 9 minus antal givne, tæller ned og viser `✓` ved 0 | `tests/browser/board.spec.mjs`, `tests/unit/board-model.test.mjs` |
| F13 | Fortryd/gentag over Pen, Snyder, Kandidater og Slet, ét trin ad gangen; ny handling rydder "gentag". I browseren med Ctrl+Z/Shift+Ctrl+Z og med knapperne | `tests/unit/board-model.test.mjs`, `tests/browser/board.spec.mjs` |
| F14 | Taster efter `event.code` (alle 9 cifre, Numpad, Shift, Alt, Cmd/Ctrl, Mellemrum, Backspace/Delete); tal slås til/fra; noteform skiftes med Mellemrum og knapper; alle 15 knapper ≥ 44×44 | `tests/unit/keys.test.mjs`, `tests/browser/board.spec.mjs`, `tests/browser/layout.spec.mjs` |
| F15 | Fejl vises ikke som standard; slået til får et forkert tal `sl-error`, understregning og "fejl" i navnet; givne tal ændres ikke | `tests/browser/board.spec.mjs`, `tests/unit/board-model.test.mjs` |
| F14 (layout) | Talknapperne står som 3×3 (1–3, 4–6, 7–9), og Slet, Fortryd og Gentag står i en fjerde kolonne ud for rækkerne (tilføjet 2026-11-30 efter ejerens ønske) | `tests/browser/layout.spec.mjs` |
| N6 (tryk) | `click()` på felt og talknap i ét synkront `evaluate`, og DOM er opdateret, før kontrollen vender tilbage | `tests/browser/board.spec.mjs` |
| N7 | Ingen vandret scroll, brættet er kvadratisk og inden for skærmen, alle knapper ≥ 44×44 ved iPhone 13, Desktop Safari, 320×568, 568×320 og 844×390 | `tests/browser/layout.spec.mjs` |
| N8 | axe-core (WCAG 2/2.1 A og AA) uden fund i lyst og mørkt tema, med fejl, noter, valg og fremhævning på brættet. Da axe springer brættets tal over (aria-hidden og genereret indhold), måles kontrasten også direkte for hver tekst mod baggrunden i tre tilstande. Temaet følger systemet; givne tal er fede, Pen-tal normale | `tests/browser/a11y.spec.mjs` |

Kontrastmålingen blev kontrolleret med vilje: en lys Pen-farve (`#9ab0d0`) fik testen til at fejle med kontrast 1,90.

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, og `build-site.yml` på `main` er grøn.
