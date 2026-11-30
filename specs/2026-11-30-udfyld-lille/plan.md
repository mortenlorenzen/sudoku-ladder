# Opfølgning: Udfyld kandidater som lille knap – plan

Ejeren syntes, at "Udfyld kandidater" fyldte, som om man skulle bruge den hele tiden, selv om den er en hjælp til fase 3. PRD F10 gør den til en engangshandling, ikke en tilstand, og fastlægger ikke størrelse eller placering. Den bliver derfor ved med at være en handling, men flyttes til én kolonne under 9 og får et stille udseende.

1. `css/board.css`: `.sl-fill` i kolonne 3, række 4, med gennemsigtig baggrund, stiplet kant, dæmpet farve og mindre skrift.
2. `tests/browser/layout.spec.mjs`: knappen står under 9 og er lige så bred som den.
