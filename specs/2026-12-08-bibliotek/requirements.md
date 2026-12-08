# Biblioteket – krav

- `data/library.json` har seks bøger i kap. 10's rækkefølge (Nybegynder, Afslapper, Klatrer, Lynløser, Ekspert, Æstet), hver med fil under `data/library/`, `count` 30, titel og beskrivelse på dansk og engelsk og én profil. Bogens titel er profilens navn (Nybegynder, Afslapper, Klatrer, Lynløser, Ekspert, Æstet), så spilleren kun har ét navn at huske; kortet gentager ikke navnet.
- Hver bog har 30 opgaver med bankens felter plus `profile`. Hver opgave har én løsning og samme vurdering som solveren, og den opfylder sin profils opskrift. Klatrerens opgaver følger stigens trin i rækkefølge. Kun Æstetens opgaver er symmetriske.
- Opgave-id'er og givne tal er unikke på tværs af banken, profilbogen og biblioteket.
- Ingen biblioteksbog hentes, før spilleren trykker "Hent" eller åbner et `?bog=`-link. En hentet bog overlever en genindlæsning uden net.
- En mislykket hentning siger det i kortet, og bogen kommer ikke med.
- En bog med én profil viser ingen profilfilter og vises i bogens egen rækkefølge.
- `?bog=<id>` åbner en indbygget eller hentet bog og henter en biblioteksbog. Adressen er ren bagefter.
- "Kopiér link" kopierer `…/sudoku-ladder/?bog=<id>` eller viser linket, hvis der ikke er en udklipsholder.
- Tællingen sender kun fra `mortenlorenzen.github.io` med site-koden `sudoku-ladder`, aldrig ved DNT/GPC, og højst én gang pr. hændelse og bog pr. besøg. N3/N4-testen (mod localhost) er uændret grøn.
