# Byggetrin 1: Skelet – krav

| ID | Krav (fra PRD) | Hvordan trin 1 opfylder det |
|---|---|---|
| N3 | Kun statiske filer. Browseren henter kun filer fra sitets egen oprindelse | Statisk Quarto-site på GitHub Pages. Ingen fetch til andre værter |
| N4 | Ingen cookies, analytics, tredjeparts-scripts eller -skrifttyper | Quartos standardtema (systemskrifter), ingen OJS-imports, ingen analytics |
| N9 | Open source (MIT) | `LICENSE` er MIT, og `package.json` siger `"license": "MIT"` |
| N10 | Dansk brugerflade. Al tekst i `i18n/da.json`, ingen tekst i koden. Sprog efter browser, dansk som standard | `js/i18n.js` + `data-i18n`-nøgler; `pickLanguage()` falder tilbage til `da` |

Desuden fra trin 1 i afsnit 7: `test.yml`, `build-site.yml`, `run-tests.sh`, `package.json`, spec-struktur og `CLAUDE.md` (11.1).

**Færdig når:** siden er live på GitHub Pages, og browsertesten for N3/N4 kører i CI.
