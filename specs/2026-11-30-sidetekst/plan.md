# Opfølgning: forsidens tekst – plan

Ejeren ønskede teksten omstruktureret: så lidt som muligt over spillet, de tre noteformer forklaret under spillet, så opgaverne, så en forklaring af fase- og teknikknapperne og til sidst en footer. Det er en tekstjustering, ikke et nyt byggetrin.

1. Over brættet: kun `app.tagline` med hovedbudskabet. `app.status` (udviklertekst om gemning) fjernes.
2. Under brættet: "De tre noteformer" med én linje pr. form (Pen, Snyder, Kandidater) og en sammenfoldet "Læs mere om noteformerne" med den længere forklaring, Snyder-tjek, Udfyld kandidater, Mellemrum og Hint.
3. Opgavevælgeren mister sin metodeforklaring og har kun overskrift, filtre og liste.
4. Efter opgaverne: "Faser og teknikker" forklarer de tre faseknapper, gennembrud og teknikknapperne.
5. Footer: "© 2026 Morten Lorenzen" (linket til GitHub blev fjernet i punkt 7).
6. Al tekst ligger i `i18n/da.json` (N10); den statiske tekst står i `index.qmd` med `data-i18n`.

7. Ejeren bad bagefter om en kort forklaring til hver teknikknap og om at fjerne linket til kildekoden fra footeren.
8. Ejeren bad om et "Om"-afsnit nederst med privatliv i fokus og teknikken bag i en sammenfoldet note.
