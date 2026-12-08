# Kompakt bibliotek – plan

Trin R3 fra UI/UX-reviewet (`specs/roadmap.md`, "Ny struktur"). Ejeren: bøgerne fylder for meget, der kan komme 20+ bøger, og "Kopiér link" er ikke nødvendigt.

1. Hver bog er én række: en tynd ryg (navy, orange når hentet), titel, én kort linje og "Hent" eller "Åbn" til højre. Ingen kort i et gitter.
2. Kataloget får feltet `short` (højst 30 tegn på dansk) til rækken. Den lange beskrivelse står stadig på bogen, når den er åbnet i opgavebogen.
3. "Kopiér link" fjernes. Links med `?bog=` virker stadig, så delte links går ikke i stykker.
4. Biblioteket holder sig i sidens spalte (480 px), også på desktop, hvor kortene før gik 800 px ud.
5. Bøger med samme profil står sammen i profilernes rækkefølge (`libraryOrder`), så "Ekspert 2" (trin R8) kommer lige efter "Ekspert". Der er ingen gruppeoverskrifter: med én eller to bøger pr. profil gentager de bare titlen.

Målt i 390 px: Biblioteket fyldte 1.480 px og fylder nu 565 px.
