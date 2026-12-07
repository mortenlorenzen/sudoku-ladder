# Flere opgavebøger – plan

Ejeren vil have flere opgavebøger i appen: først en lille bog med få opgaver pr. spillerprofil (næste trin), senere én bog pr. profil. Dette trin laver formatet og bogvælgeren; den eksisterende bog med 900 opgaver virker uændret. PRD'en nævner kun én bank (F1, 6.3), så formatet er et nyt valg (se `questions.md` og "Decisions log").

1. `data/books.json` lister bøgerne. Hver bog har `id`, `file` (en fil med opgaver i bankens datamodel, PRD 6.3), `title` og `description` pr. sprog og eventuelt `profiles` (profilernes id'er i bogens rækkefølge). Den første bog er `ladder` med `data/puzzles.json`, som ikke ændres.
2. En opgave i en bog med profiler kan have feltet `profile`. Profilernes navne og korte beskrivelser står i sprogfilen (`profile.<id>.name`, `profile.<id>.short`), fordi samme profil kan gå igen i flere bøger.
3. `js/books.js` henter listen og alle bøger (med `no-cache` som før) og tjekker, at bog-id'er og opgave-id'er er unikke på tværs af bøger, så gemte spil og resultater stadig kan nøgles på opgave-id.
4. Opgavebogen får en række bogknapper over titlen, når der er mere end én bog. Titel og undertitel kommer fra bogen. En bog med profiler får et profilfilter, en kort tekst om den valgte profil og grupperer listen efter profil i bogens rækkefølge (inden for en profil i bogens egen rækkefølge, fordi Klatrerens opgaver er en stige).
5. Den bog, der rummer den aktuelle opgave, er åben, når siden indlæses. Opgavelinjen over brættet nævner profilen.
