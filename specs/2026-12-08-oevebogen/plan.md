# Øvebogen – plan

Trin R6 fra UI/UX-reviewet (`specs/roadmap.md`, "Ny struktur"). Ejeren ville droppe opgavebogen med 900 opgaver, "medmindre du synes, vi mister noget værdifuldt". Den er det eneste sted, man kan filtrere på fase og teknik og øve én teknik ad gangen, så den bliver i stedet en bog i Biblioteket.

1. Bogen `ladder` hedder nu "Øvebogen" og har `"shelf": "library"` i `data/books.json`. Den følger stadig med appen (offline, intet at hente) og beholder sine filtre.
2. "Find din profil" står først i `data/books.json` og åbnes ved første besøg. En ny spiller ser kun den på "Mine bøger".
3. Biblioteket viser Øvebogen øverst med "Åbn". "Åbn" sætter den på reolen; "Læg tilbage i Biblioteket" fjerner den igen.
4. En spiller, der allerede har spillet i de 900 opgaver (løst, i gang eller aktuel opgave), har Øvebogen på reolen fra start, så intet forsvinder ved opdateringen.
5. GoatCounter tæller kun bibliotekets egne bøger, ikke Øvebogen.
6. Browsertestene starter som før i Øvebogen på `p0001` (sat i `playwright.config.mjs`); en egen test dækker første besøg med tomt lager.
