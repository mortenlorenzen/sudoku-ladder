# Biblioteket – plan

Ejeren vil have flere opgavebøger med 30 opgaver hver, et bibliotek i appen, et link pr. bog og anonym tælling med GoatCounter. Alt er gratis. Bygger på bogformatet fra `2026-12-07-flere-boeger` og opskrifterne fra `2026-12-07-profilbog`.

1. `scripts/generate-library.mjs` laver én bog pr. spillerprofil fra kap. 10 med samme opskrifter som profilbogen (`scripts/feel.mjs`): 30 opgaver pr. bog, fast seed, ca. 4 min. Afslapperen får 20 rolige og 10 med en usynlig mur, Lynløseren 20 i fase 1 og 10 med én Snyder-forhindring, Klatreren 4–4–4–4–4–4–3–3 op ad stigens otte trin. Givne tal er unikke på tværs af alle bøger. Id'er har ét bogstav pr. bog: `n`, `r`, `i`, `s`, `x`, `a` + to cifre.
2. Kataloget `data/library.json` følger med appen (titel, beskrivelse, profil, antal). Selve opgaverne i `data/library/<profil>.json` hentes først, når spilleren trykker "Hent". Service workeren cacher dem ikke på forhånd (`cacheList`). En hentet bog gemmes i localStorage og kan spilles offline.
3. Sektionen "Bibliotek" under opgavebogen viser et kort pr. bog med "Hent" (eller "Åbn") og "Kopiér link". En hentet bog kommer med i bogknapperne og åbnes med sin første uløste opgave.
4. Et link `?bog=<id>` åbner bogen og henter den først, hvis den kommer fra biblioteket. Parameteren fjernes fra adressen bagefter.
5. `js/count.js` tæller tre hændelser pr. bog med GoatCounters count-endpoint: `bog/vist/<id>` (kortet er på skærmen), `bog/hentet/<id>` og `bog/loest/<id>` (første løste opgave i en bog). Ingen cookies, intet tredjeparts-script. Site-koden er `sudoku-ladder` (sudoku-ladder.goatcounter.com). Der tælles kun på det udgivne site (`mortenlorenzen.github.io`), så lokale kørsler og testene sender intet, og aldrig ved Do Not Track eller Global Privacy Control.
