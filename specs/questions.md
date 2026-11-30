# Spørgsmål og egne valg

Uafklarede ting og valg, som en thread selv har truffet, med begrundelse (PRD 11.2). Ejeren gennemgår dem løbende (PRD 11.3).

## Byggetrin 1

- **CI-checket `test` er ikke påkrævet i rulesettet endnu.** PRD 11.4 punkt 3 siger, at det kan gøres påkrævet efter byggetrin 1. Det kræver ejerens adgang til repo-indstillingerne: Settings → Rules → `protect-main` → "Require status checks to pass" → tilføj `test`.
- **Sidens titel "Sudoku Ladder" står i `_quarto.yml` og `index.qmd`, ikke i sprogfilen.** Det er produktets navn og oversættes ikke, ligesom teknikkernes navne (N10). Al øvrig tekst ligger i `i18n/da.json`.

## Byggetrin 2

- **Noteformerne kan allerede skrives.** F14 (trin 2) kræver vælgeren for noteform, Mellemrum, Shift+tal og Alt+tal, så Snyder- og kandidatnoter kan skrives, slås til/fra, slettes og fortrydes nu. Reglerne for noter (F7–F10a: Snyder-tjek, Snyder-skub, Udfyld kandidater, automatisk oprydning) og deres tests kommer i trin 5.
- **Slet:** sletter Pen-tallet, hvis der er et; ellers alle noter i feltet (begge former). PRD'en siger ikke, hvad Slet gør med noter.
- **Noter i et felt med Pen-tal** skjules, men bevares, så de kommer igen, når tallet slettes. Der kan ikke skrives nye noter i et felt med Pen-tal.
- **Fremhævet tal (F11):** feltets eget tal, ellers det tal, der senest blev valgt på talknapperne eller tastaturet. Et tal kan vælges uden valgt felt, så det kun fremhæves.
- **Tælleren (F12)** tæller givne tal og Pen-tal, også forkerte. Den går ikke under 0.
- **Et løst bræt låses:** når alle felter er rigtige, vises "Løst! Godt gået.", og flere ændringer afvises. Det gør tiden (F20) og statistikken (F23) entydige senere.
- **Den faste opgave** er eksemplet fra PRD 6.3 i `js/demo-puzzle.js`, indtil opgavebanken kommer i trin 4. Løsningen til fejlvisning (F15) kommer fra opgaven; fra trin 3 kan `sudoku.js` regne den.
- **"Vis fejl" og noteformen gemmes ikke endnu.** Indstillinger og spil gemmes i trin 7 (F20).
- **Fortryd/Gentag og Slet vises som symboler** (↶ ↷ ⌫) med navnet som `aria-label` og `title`, så seks knapper kan stå på én række ved 320 px. Symbolerne ligger også i `i18n/da.json`.

## Byggetrin 3

- **Hidden Singles uden mure kommer før dem med mure.** 4.1.1 siger, at solveren scanner ét tal ad gangen og må bruge mure for tallet, men ikke, om en single uden mure for et senere tal går forud for en single med mure for et tidligere tal. Solveren leder først efter singler uden mure for alle tal (1–9) og bruger kun mure, når der ingen er. Det er mindst mulig hovedregning først, og det giver eksemplet i 6.3 præcis `["hidden-single"]`.
- **Scanningsrækkefølge:** tal 1–9, og for hvert tal blokke, rækker og kolonner (som i 4.1.1: "i blokke, rækker og kolonner"). b ser først på områder med 1 tomt felt, så 2, så 3. c tager felterne i læserækkefølge. Rækkefølgen afgør kun, hvilket træk der vælges, når flere af samme teknik findes; fase og tags afhænger kun lidt af den.
- **Hvilket mur-tag en single får:** de murtyper, der fjernede tallet fra de andre mulige felter i området, inklusive typerne bag de mure, en mur byggede på. Kræver en single både pointing og box-line, får den begge tags.
- **Fase 2 og 3 findes ikke endnu.** Indtil trin 6 giver `rate()` `phase: null` for alt, fase 1 ikke kan løse. Fra trin 6 betyder `null` "uden for stigen" (F6).
- **Brættet bruger stadig den faste løsning i `js/demo-puzzle.js`.** En unit-test sikrer, at `rate()` giver samme løsning. Brættet får løsningen fra solveren, når opgavebanken kommer i trin 4.

## Byggetrin 4

- **Opgavevælgeren er skrevet i almindelig JavaScript (`js/picker.js`), ikke i Observable JS.** PRD 6.1 nævner OJS til vælgeren. Vælgeren skal lægge opgaven på brættet, som er en JS-komponent med egen tilstand, og det er enklest uden OJS' reaktive celler. Det holder også N1/N4 sikre (6.2 advarer om OJS-runtimens CDN-kilde), og N5 lille. Statistik og indstillinger kan stadig bruge OJS senere.
- **Flere tags betyder "alle valgte tags".** F5 siger "ét eller flere tags", men ikke om opgaven skal have et af dem eller dem alle. "Alle" passer til træning (U1): man kan vælge en kombination, fx `pointing` + `naked-single`. Flere faser betyder "en af dem". Intet valg viser alt.
- **Løste opgaver huskes kun, mens siden er åben.** F5 kræver markering, men gemning i browseren hører til trin 7 (F20). Markeringen ("✓ løst") virker nu, og den gemmes fra trin 7.
- **Eksemplet fra PRD 6.3 er `p0001`** i banken med samme id som i datamodellen. Resten er genereret. Brættet åbner `p0001` ved start, og `js/demo-puzzle.js` er fjernet.
- **Antal givne tal:** generatoren sigter efter 22–34 givne tal (tilfældigt pr. opgave). Færre givne tal giver flere mure og Naked Singles, så tag-filteret har noget at vise: banken har 48 opgaver med `near-full-single`, 39 med `naked-single`, 30 med `pointing` og 27 med `box-line`. Alle har `hidden-single`.
- **Generatoren nåede målet:** 300 fase 1-opgaver på ca. 6 sekunder, langt under tidsgrænsen på 30 minutter (6.1).
- **Fase 1-opgaver har altid `phase_breaks: 0`,** så sorteringen i fase 1 falder tilbage på `id`.
