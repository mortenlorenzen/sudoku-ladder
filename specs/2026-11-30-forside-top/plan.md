# Opfølgning: forsidens top med logo, mørkt tema og fejring – plan

Ejeren ønskede efter trin 7 fire ting: app-ikonet (trappen i en 3×3-blok fra trin 7) som logo ved navnet, kun en kort værdisætning i toppen, en kontakt til mørkt tema og en lille, tilfældig fejring, når en opgave er løst. PRD'en nævner ingen af dem; N8 kræver lyst og mørkt tema efter systemet, og det gælder stadig, når kontakten ikke er brugt.

1. `scripts/make-icons.mjs` skriver også `icons/logo.svg` med samme tegning som PNG-ikonerne (afrundede hjørner, fordi logoet står på siden).
2. `index.qmd`: egen top (`.sl-header`) med logo, navn og temakontakt; Quartos titelblok skjules. Værdisætningen står i `app.tagline`.
3. `head.html` sætter `data-theme` på `<html>` før siden tegnes; `js/theme.js` laver kontakten og gemmer valget under `sudoku-ladder.settings.theme`. `css/board.css` skifter farver på `data-theme` i stedet for `prefers-color-scheme`.
4. `js/celebrate.js`: et tilfældigt dyr (emoji og en sætning fra `i18n/da.json`) glider op nederst på skærmen ved en ny løsning og forsvinder efter 12 sekunder eller ved et tryk på dyret (ændret fra 4,5 sekunder efter ejerens ønske). Aldrig det samme dyr to gange i træk.
5. Tests: `tests/unit/header.test.mjs` og `tests/browser/header.spec.mjs`.
6. Opfølgning: under "Faser og teknikker" foldes forklaringen af faserne og af teknikkerne hver for sig sammen ("Hvad betyder faserne?", "Hvad betyder teknikkerne?"), så forsiden føles kortere.
