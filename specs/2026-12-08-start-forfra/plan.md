# Start forfra – plan

Trin R2 fra UI/UX-reviewet (`specs/roadmap.md`, "Ny struktur"). Ejeren vil have en knap til at starte en opgave forfra.

1. `clearAll(game)` i `js/board-model.js` sletter alle tal og noter, spilleren har skrevet. De givne tal bliver. Det er ét fortryd-trin, så Fortryd henter det hele tilbage. Der er ingen bekræftelsesdialog, for en popup er mere forstyrrende end en fortrydelig handling.
2. Knappen "↺ Start forfra" står til højre i opgavelinjen over brættet, ikke i tastaturet, hvor den kan rammes ved en fejl. Den er usynlig, men holder sin plads, når der intet er at slette, eller opgaven er løst, så brættet ikke flytter sig. En løst opgave startes stadig forfra med "Spil forfra" i gennemgangen.
3. Efter et tryk siger statuslinjen under brættet: "Startet forfra. Fortryd henter dine tal og noter tilbage."
4. Uret, hints og noteniveauet (F23) nulstilles ikke: det er stadig samme spil.
