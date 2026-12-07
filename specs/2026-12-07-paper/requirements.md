# Paper til spillerne – krav

- `paper.html` renderes fra `paper.qmd`, har `lang="en"` og titlen "Sudokus that feel good".
- Paperet nævner de tre faser (Pen, Snyder notes, Candidates), de seks profiler med bogens engelske navne og bogen "Find your profile".
- Paperet giver ingen genereringsopskrifter: ingen tærskler, filtre eller generatorindstillinger.
- `#about` på forsiden har et link til `paper.html`; linkteksten står i `i18n/da.json` (N10) og siger, at paperet er på engelsk.
- Paperet har links tilbage til forsiden. Alle stier er relative.
- Siden henter kun egne filer og sætter ingen cookies (N3, N4), og service workeren cacher den (N1; sker automatisk, fordi `post-render.mjs` lister alle filer i `_site`).
- Ingen axe-fejl og kontrast ≥ 4,5:1 i lyst og mørkt tema (N8).
