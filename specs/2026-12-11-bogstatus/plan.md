# Bogstatus og færre folder – plan

Trin R9, ejerens forslag efter gennemsyn af R1–R8 (2026-12-11): "1) alle bøger har status (løst, i gang) evt. også fase 2) i 'Noteformer og faser' ikke kollapse tekst 'Læs mere om noteformerne' i overordnet kollaps, evt. organisere teksten med Tabset Panel? 3) i 'Sudokuer, der føles gode' igen kollapset tekst 'Teknikken bag', da dette er et længere paper i forvejen".

1. Hvert omslag under "Mine bøger" og hver række i Biblioteket viser bogens faser ("Fase 1–3") og status: "Ikke startet", "✎ I gang" eller "✓ Løst". Biblioteket viser også antal løste, når bogen er i gang. Status opdateres, når en opgave påbegyndes eller løses.
2. Kataloget `data/library.json` får feltet `phases`, så faserne kan vises, før bogen er hentet. Øvebogens faser regnes ud fra dens opgaver.
3. "Noteformer og faser" mister sin indre fold: de længere tekster står under hver sin noteform (Snyder-navnet og Snyder-tjek under fase 2, "Udfyld kandidater" under fase 3). Ingen tabset, se `specs/questions.md`.
4. "Teknikken bag" på Om-siden bliver et almindeligt underafsnit (`#teknikken`) i stedet for en fold.
