# Flere opgavebøger – krav

- `data/books.json` er en liste af bøger; den første er `ladder` med `data/puzzles.json`. Uden andre bøger ser appen ud og opfører sig som før (titel "Opgavebogen", "900 opgaver", ingen bogknapper).
- Opgave-id'er og bog-id'er er unikke på tværs af bøger; ellers starter appen ikke med bøgerne (fejl i `checkBooks`), og testen fejler.
- En opgaves `profile` skal være en af bogens `profiles`, og hver profil har navn og kort tekst i sprogfilen.
- Med flere bøger skifter en bogknap bog, nulstiller filtrene og viser bogens titel og beskrivelse (`{n}` er antallet af opgaver).
- En bog med profiler har et profilfilter. Flere valgte profiler viser opgaver med en af dem. Én valgt profil viser profilens korte tekst. Listen står i profilernes rækkefølge, og hver række nævner profilen.
- Efter genindlæsning er den aktuelle opgaves bog åben.
- Al tekst i brugerfladen i sprogfilen (N10); bøgernes titler og beskrivelser i `data/books.json` pr. sprog. Kun filer fra egen oprindelse (N3), og service workeren cacher bøgerne (N1).
