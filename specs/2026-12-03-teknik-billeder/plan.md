# Opfølgning: teknikkerne som billeder – plan

Ejeren vil have hver teknik under "Hvad betyder teknikkerne?" vist med et, to eller tre små billeder og meget kort tekst, fx et let og et svært eksempel på Naked Single. Det skal være en hurtig visuel forklaring, ikke en vejledning, og man må ikke skulle scrolle gennem en lang liste af figurer. Der kommer ingen nye teknikker. Det er en opfølgning, ikke et nyt byggetrin.

1. Boksen forbliver lukket. Indeni: én fane pr. fase (Fase 1–3, som Quartos tabsets, men bygget i JavaScript, fordi al tekst skal komme fra sprogfilen), en linje om fasens noteform og en lille knap pr. teknik i fasen. Kun den valgte tekniks billeder vises.
2. Billederne er små SVG-brætter tegnet af `js/techniques.js` ud fra data i `js/technique-figures.js`: et udsnit af brættet (en række, en blok, et bånd eller hele brættet) med givne tal, noter, scannelinjer, skravering, grønt målfelt og røde, overstregede sletninger. Farverne er temaets variabler, så lyst og mørkt tema virker (N8).
3. Hvor det giver mening, er der et "Let at se" og et "Sværere at se" (fx få tal mod mange, eller ét tal ad gangen mod alle kandidater). Single på kandidater viser de to former (én kandidat i feltet, ét felt til tallet). De sjældne teknikker har ét eksempel.
4. Eksemplerne er vores egne (sudoku.coach var kun inspiration). En unit-test tjekker, at hvert billede er et lovligt udsnit, at noterne passer til de givne tal, og at trækket faktisk følger af det, billedet viser.
5. Teksterne pr. teknik bliver én til to korte sætninger i `i18n/da.json` (N10). En forklaring af farverne står under billederne.
