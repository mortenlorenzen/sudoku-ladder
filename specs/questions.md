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

## Byggetrin 5

- **Snyder-tjekkets "mulige pladser" bruger hele fase 2** (F8 henviser til 4.1.1): de placerede tal, mure (pointing og box-line) og de tre udledninger, gentaget. Derfor kan en note være rigtig, selv om tallet har tre pladser ved ren scanning, og en note kan være forkert, selv om tallet ser ud til at have to. Udledningerne bruger solverens egne Snyder-noter (alle tal med præcis to pladser i en blok), aldrig brugerens.
- **Forkerte Pen-tal tæller som placerede tal** i Snyder-tjekket. F8 siger "de placerede tal", og tjekket må ikke afsløre løsningen.
- **Brud og påmindelse vises forskelligt:** brud med fejlfarven og stiplet ramme, påmindelsen (eneste plads, F8) med Pen-farven og fuld ramme, og begge med tekst i feltets navn. PRD'en kræver kun en markering.
- **Snyder-skub: "egne Snyder-par"** er præcis to tomme felter i blokken med Snyder-noten for tallet. Skubbet læses, før oprydningen (F10a) fjerner noten i det andet felt.
- **"Næste handling" for skubbet** er en ændring af brættet (tal, note, slet, udfyld), fortryd eller gentag. At vælge et felt eller skifte noteform er ikke en handling, så man kan trykke på det skubbede felt uden at miste markeringen.
- **Oprydningen (F10a) sker kun, når et tal sættes,** også når et Pen-tal erstatter et andet. At fjerne et Pen-tal giver ikke noter tilbage (det gør fortryd).
- **Udfyld kandidater** bruger alle placerede tal, også forkerte Pen-tal, og fylder kun tomme felter. Er intet ændret, er det ingen handling i fortryd.
- **Snyder-tjek-indstillingen gemmes ikke endnu,** ligesom "Vis fejl". Indstillinger gemmes i trin 7 (F20).

## Byggetrin 6

- **Stablede par (udledning 3) dækkes altid af en box-line-mur.** Når et tal har Snyder-par i to blokke i samme blok-søjle i de samme to kolonner, har tallet ingen pladser i den tredje kolonne i de to blokke, så box-line-muren i den kolonne fjerner tallet fra de to kolonner i den tredje blok. Det er præcis udledning 3. Med alle mure i fikspunktet (som Snyder-tjekket fra trin 5) ville række 6 derfor aldrig blive et træk, og PRD'ens "færdig når" (en fixture pr. række) kunne ikke opfyldes. Valg: i solverens fase 2-træk springes netop den box-line-mur over, som stablede par viser, så solveren tager den som trækket `snyder-stacked-pairs`. Snyder-tjekket (`snyderPlaces()`) er uændret, fordi udledning 3 giver samme sletning. 83 af bankens opgaver bruger stablede par.
- **Fase 2-sletninger huskes af solveren.** 4.1.1 siger, at udledningerne beregnes igen hver gang og ikke gemmes. Hvis solveren ikke huskede en Hidden Pair-sletning, ville den finde samme mønster igen i næste træk og aldrig komme videre. Sletningen er altid en følge af tallene og noterne, så solveren gemmer den i `elim2` og tæller den som ét træk. Snyder-tjekket bruger fortsat kun de placerede tal.
- **Et sletningstræk er ét mønster.** En Naked Pair, X-Wing osv. sletter alle de kandidater, mønstret udelukker, i ét træk. `steps` tæller altså mønstre, ikke enkelte kandidater, og hintets niveau 4 viser alle sletningerne.
- **Rækkefølge inden for en række i 4.1.2:** Hidden Single før Naked Single (fase 2 og 3, som a før c i fase 1); pointing før box-line; par før tripler; X-Wing i rækker før kolonner; områderne blokke, rækker, kolonner; tallene 1–9.
- **Fase 2's mure gælder alle tal på én gang** (som Snyder-tjekket i trin 5). En `snyder-single` kan derfor også være en Naked Single, der først ses, når andre tals mure er med. Hintet nævner de tal, der er udelukket fra feltet, som dem, der skal have Snyder-noter.
- **Fase 3's kandidater skrives, når fase 3 første gang er nødvendig**, ud fra de placerede tal. Fase 2's sletninger kommer ikke med i kandidaterne; senere placeringer rydder kandidaterne som F10a.
- **Hint fra en frisk solver.** Hintet starter fra de placerede tal uden solverens hukommelse (F16). Fase 2- og 3-sletninger, brugeren ikke har lavet i sine kandidater, foreslås derfor igen. En sletning tæller som "lavet", når feltet har kandidater, og tallet ikke er blandt dem. Fase 2-sletninger kan også springes over på den måde.
- **Hintets tekst og markeringer:** felterne skrives "r3k5" (række, kolonne). Niveau 2 markerer området med prikket ramme og farve, niveau 3 felterne med dobbelt ramme, niveau 4 trækkets felt(er) med fuld ramme. Teksten for alle niveauer op til det aktuelle står over kontrollerne. En Hidden Single med mur i fase 1 nævner muren på niveau 1.
- **Hint-knappen** står under Gentag i fjerde kolonne, og "Udfyld kandidater" spændte over de tre talkolonner. Senere gjort til en lille knap under 9 (se nedenfor). Der er ingen tast for Hint; F14 nævner ingen.
- **Hint i et løst bræt** er slået fra. Uden for stigen siger hintet det, når solveren intet træk finder (F6, trin 8).
- **Gennemgangen (F19)** vises under brættet, når opgaven er løst, som en knap "Gennemgå løsningen". Den har sit eget læsbare bræt, så spillet ikke røres, og viser solverens kandidater fra første fase 3-træk. Trækkets felter har fuld ramme, mønstrets felter prikket ramme.
- **Generatoren:** hver fase har sin egen PRNG (`SEED`, `SEED + 2`, `SEED + 3`), så fase 1 er tegn for tegn som i trin 4, og hver fase kan genskabes alene. Fase 2 og 3 skæres ned, så længe opgaven har én løsning og ikke kræver mere end den ønskede fase, og beholdes kun, hvis den ender i fasen. Målet blev nået: 300 opgaver i hver fase på ca. 3½ minut, langt under 30 minutter (6.1).
- **Reproducerbarhedstesten** genskaber nu fase 1 helt og de første 10 opgaver i fase 2 og 3 (hele kørslen tager minutter). Fase 1-linjerne fra trin 4 tjekkes desuden med en hash.
- **Banken er 285 KB** (900 opgaver). Grænsen i testen er hævet fra 200 til 350 KB; N5's grænse på 1 MB for appens egne filer gælder stadig og testes i trin 7.
- **Tælleren (F12) faldt ikke på ejerens enhed** efter trin 6, selv om testene i Playwright WebKit viste den rigtige værdi. Sandsynlig årsag: Safari tegner ikke `::before` med `attr(data-n)` igen, når kun attributten ændres. Rettet ved at udskifte tæller-elementet og bruge `[data-n]` i vælgeren; en browsertest måler nu det tegnede tal. Det kan kun bekræftes på en rigtig iPhone (11.3).
- **Håndskrift til egne tal** (ejerens ønske efter trin 6): PRD'en nævner det ikke. Valg: en afkrydsning ved de andre indstillinger, fra som standard, der kun ændrer Pen-tal. Notecifre og givne tal beholder systemskriften. Valget gemmes allerede nu (F20); Snyder-tjek og Vis fejl gemmes først med resten i trin 7. Service workeren i trin 7 skal også cache `fonts/`.
- **Rå tekstnøgle efter udgivelse:** Ejeren så `board.settings.handwriting` i stedet for teksten lige efter #12. Nøglen fandtes i `i18n/da.json` på `main`; årsagen var en sprogfil fra browserens cache sammen med ny kode. Rettet ved at hente sprogfil og bank med `cache: "no-cache"`.
- **Udfyld kandidater som lille knap** (ejerens spørgsmål efter #12): ejeren spurgte, om knappen burde være en til/fra-indstilling. PRD F10 gør den til en engangshandling, der skriver kandidaterne én gang og derefter holdes ved lige af oprydningen (F10a); en tilstand, der altid viser kandidater, ville være den genvej, metoden træner væk fra. Valg, som ejeren sagde ja til: handlingen beholdes, men knappen står nu kun under 9 med stiplet kant, dæmpet farve og mindre skrift.
- **Forsidens tekst** (ejerens ønske efter #14): ejeren var i tvivl om, hvor lang forklaringen af noteformerne skal være. Valg: én linje pr. noteform er synlig, og den længere forklaring (metoden, Snyder-tjek, Udfyld kandidater, Mellemrum og Hint) ligger i en lukket "Læs mere". Så kan en ny spiller komme i gang med tre linjer, og den, der går i stå, kan slå reglerne op. Metodeforklaringen er flyttet fra opgavevælgeren til noteformerne, og vælgeren forklares efter listen. "Gemning kommer senere" er fjernet fra forsiden. Footeren har kun copyright (linket til repoet blev fjernet efter ejerens ønske). Hver teknikknap har fået en forklaring på én sætning efter `docs/sudoku-teknikker.md`.
- **Om-afsnittet** (ejerens ønske): lover kun det, der allerede holder og testes (N3, N4, F2, N9). Offline nævnes først, når service workeren findes (byggetrin 7); så skal afsnittet opdateres. Opdateret i trin 7 med "Virker offline" og at spil og statistik gemmes lokalt og kan eksporteres.
- **Trin 7, gemning (F20):** Snyder-tjek, Vis fejl, noteform og løste opgaver gemmes nu (punkterne ovenfor om trin 7 er løst). Valg: den opgave, der sidst var åben, genåbnes præcis som forladt, også når den er løst (med gennemgangen). Vælger man en løst opgave i listen, starter et nyt spil; den første løsning bliver i resultaterne. Et uløst spil fortsætter, når opgaven vælges igen. PRD'en siger ikke, hvad der sker, når en løst opgave åbnes igen.
- **Trin 7, tid (F20):** tiden vises ikke under spillet; den gemmes til statistikken i trin 8. PRD'en kræver kun, at den gemmes og tæller rigtigt.
- **Trin 7, hints (F20/F23):** gemt er antal hints og det højeste niveau, hvert hint nåede, plus det hint, der står åbent, med sit niveau, så det står der igen efter genindlæsning.
- **Trin 7, påmindelse (F21):** "løst siden sidste eksport" regnes ud fra resultaternes `solved_at`. En import tæller som en eksport på filens dato, så påmindelsen ikke kommer med det samme bagefter.
- **Trin 7, import:** erstatter alle `sudoku-ladder.*`-nøgler og genindlæser siden. Filer med `schema_version` ≠ 1 afvises. Egne opgaver (F6) kommer i trin 8 og kan tilføje et felt til filen.
- **Trin 7, test på iPhone:** offline er testet i headless WebKit. Ejeren tester i flytilstand og "Føj til hjemmeskærm" efter trin 8 (11.3).
- **Forsidens top** (ejerens ønske efter trin 7): PRD'en nævner hverken logo, temakontakt eller fejring. Valg: app-ikonet bliver logo (samme tegning, nu også som SVG), toppen viser kun værdisætningen "Løs Sudoku med så få noter som muligt, og tag et trin op ad stigen, når du går i stå." ("stigen" binder sætningen til navnet og logoet). Temakontakten tilsidesætter N8's systemtema, men uden valg følges systemet som før. Fejringen er en emoji med en sætning, der glider op nederst og forsvinder efter 12 sekunder eller ved et tryk på dyret (først 4,5 sekunder, men ejeren syntes, det var for hurtigt); den bruger ingen billeder og er skjult for skærmlæsere, så PRD-funktionerne er uændrede. Emoji tegnes af systemets skrift og kan se lidt forskellige ud fra enhed til enhed.
- **Faser og teknikker foldet sammen** (ejerens ønske efter #20): forsiden føltes for lang. Valg: overskriften står, men forklaringen af faserne og af teknikkerne ligger hver i sin lukkede boks, som "Læs mere om noteformerne". Knapperne i opgavevælgeren er uændrede.
