# Byggetrin 2: Bræt – krav

| ID | Krav (fra PRD) | Hvordan trin 2 opfylder det |
|---|---|---|
| F11 | Valgt felt fremhæver række, kolonne og blok. Tallet i feltet, eller et tal valgt på talknapperne, fremhæves på hele brættet, også i noter | `sl-peer` på de 20 naboer, `sl-same` (baggrund + ring) på felter med tallet, `sl-note-hl` (fed + understreget) på noter med tallet. Tallet er feltets eget tal, ellers det senest valgte tal |
| F12 | Tæller over manglende tal på talknapperne; et tal placeret 9 gange vises som færdigt | Lille tal under hvert ciffer; `✓` og `sl-done` ved 0. Tælleren bruger givne + Pen-tal |
| F13 | Fortryd/gentag for alle handlinger, også noter og sletning | Én historik af handlinger (feltændringer før/efter). Ny handling efter fortryd rydder "gentag". Historikken er ren data, så den kan gemmes i trin 7 (F20) |
| F14 | Touch: tryk vælger felt; talknapper, Slet, Fortryd, Gentag og noteform-vælger, mindst 44×44. Tastatur: pile, 1–9, Backspace/Delete, Mellemrum, Shift+tal, Alt+tal, Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z, efter `event.code`. Samme tal igen fjerner det | Alt sammen i `board.js`/`keys.js`. Noteform-vælgeren viser altid den aktive form (`aria-pressed`, fyld, fed, kant) |
| F15 | Fejlvisning slået fra som standard; Pen-tal, der afviger fra løsningen, markeres med farve og tegn. Givne tal kan ikke ændres | "Vis fejl" (fra som standard): rød farve + bølget understregning + "fejl" i feltets navn. `input`/`erase` afviser givne felter |
| N6 (tryk) | Et tryk opdaterer tilstand og DOM synkront i samme event-handler | `render()` kaldes synkront i hver handler; ingen `await`, timere eller rAF |
| N7 | Safari på iPhone og Mac, stående og liggende, fra 320 px | Ét kolonne-layout, der skalerer med containerens bredde; i liggende format på lave skærme står brættet og knapperne side om side |
| N8 | Lyst/mørkt tema efter systemet; farve bærer aldrig betydning alene; kontrast ≥ 4,5:1, tjekket med axe-core | CSS-variabler med `prefers-color-scheme: dark`; givne tal fed (700), Pen-tal normal (400); fejl understreget; samme tal med ring; valgt felt med tyk ring |

Afgrænsning: Noteformerne kan skrives (F14 kræver tasterne og vælgeren), men reglerne om noter (F7–F10a: Snyder-tjek, Snyder-skub, Udfyld kandidater, automatisk oprydning) hører til byggetrin 5.

**Færdig når:** en fast opgave kan spilles færdig med tastatur og med touch i Playwright.
