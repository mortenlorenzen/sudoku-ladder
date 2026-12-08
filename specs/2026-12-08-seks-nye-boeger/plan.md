# Seks nye bøger – plan

Trin R8 fra UI/UX-reviewet (`specs/roadmap.md`, "Ny struktur"). Ejeren bad om seks bøger mere og overlod valget af profiler til Claude.

1. Én bog mere pr. profil, så hver profil har to. Navnene følger ejerens regel fra 2026-12-08: "Nybegynder 2", "Ekspert 2" osv. Id'erne er `<profil>-2`, opgave-id'erne har præfikset `n2`, `r2`, `i2`, `s2`, `x2`, `a2` + to cifre.
2. Samme opskrifter som bog 1 (`scripts/feel.mjs`, bogens kap. 10), men hvor opskriften har flere trin, hælder bog 2 til den anden side: Afslapper 2 og Lynløser 2 har to tredjedele med en mur eller forhindring (bog 1: en tredjedel), og Klatrer 2 bruger flest opgaver på stigens øverste trin (2–2–3–3–4–4–6–6).
3. Bog 2 trækker fra sin egen tilfældighedsstrøm (seed + 10.000), og givne tal er unikke på tværs af alle bøger.
4. Kataloget har `short` og `description` til hver bog. Biblioteket stiller en profils to bøger sammen (`libraryOrder` fra trin R3).
5. `node scripts/generate-library.mjs expert-2` laver én bog; de seks nye tog 3 min. 42 s.
