# Opfølgning: forsidens top med logo, mørkt tema og fejring – krav

- Toppen viser app-ikonet som logo ved navnet "Sudoku Ladder" og én kort værdisætning. Der er én synlig overskrift.
- `icons/logo.svg` er præcis det, `scripts/make-icons.mjs` skriver.
- Temakontakten er en `role="switch"` med navnet "Mørkt tema" og er mindst 44×44 (N7).
- Uden gemt valg følger temaet systemet (N8), også når systemet skifter undervejs. Et valg med kontakten gemmes og vinder over systemet, og et gemt mørkt tema blinker ikke lyst ved indlæsning.
- Begge temaer, også mørkt valgt med kontakten, har ingen axe-fejl (N8).
- En ny løsning viser et tilfældigt dyr med en sætning; det er aldrig det samme dyr som sidst, er skjult for skærmlæsere (statuslinjen siger allerede "Løst!"), lukkes med et tryk på dyret og forsvinder ellers af sig selv efter 12 sekunder. Med "reducer bevægelse" vises det uden animation.
- Et løst spil, der genåbnes, fejres ikke igen.
- Ingen billeder eller biblioteker til fejringen: kun emoji, CSS og tekst fra `i18n/da.json` (N5, N10).
- Forklaringen af faserne og af teknikkerne er lukket som standard og åbnes hver for sig; overskriften "Faser og teknikker" står stadig synlig.
