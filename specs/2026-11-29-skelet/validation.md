# Byggetrin 1: Skelet – validering

| Krav | Test | Fil |
|---|---|---|
| N3 | Hver renderet side i `_site` åbnes i WebKit (iPhone 13 og Desktop Safari). Testen fejler, hvis der sendes en forespørgsel til en anden vært end sitets egen | `tests/browser/privacy.spec.mjs` |
| N4 | Samme test fejler, hvis `document.cookie` ikke er tom, eller browserkonteksten har cookies. Fremmede scripts og skrifttyper fanges af N3-delen | `tests/browser/privacy.spec.mjs` |
| N9 | `LICENSE` er MIT-licensen, og `package.json` har `"license": "MIT"` | `tests/unit/license.test.mjs` |
| N10 | Hver tekstnøgle, koden bruger (`data-i18n`, `t()`, `translate()`), findes i `i18n/da.json`; sprogvalget falder tilbage til dansk | `tests/unit/i18n.test.mjs` |
| N10 | Forsiden viser dansk tekst fra sprogfilen, og `<html lang="da">` | `tests/browser/privacy.spec.mjs` |
| 6.2 | `_quarto.yml` bruger standardtemaet og kopierer `js/` og `i18n/` | `tests/unit/site-config.test.mjs` |

Testen for N3/N4 blev også kontrolleret med vilje: et indsat `<img src="https://example.com/…">` og en sat cookie fik den til at fejle.

**Færdig når:** `./run-tests.sh` er grøn lokalt og i CI-checket `test`, `build-site.yml` på `main` er grøn, og siden svarer på `https://mortenlorenzen.github.io/sudoku-ladder/`.
