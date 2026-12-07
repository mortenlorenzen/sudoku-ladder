# Profilbogen "Find din profil" – plan

Ejeren vil have én ny opgavebog med få opgaver pr. spillerprofil, lavet efter bogens metode (`docs/book` kap. 9 og 10). Den skal vise sammenhænge og forskelle mellem profilerne, validere ideen og lade nye spillere finde deres profil. Senere kan der komme én bog pr. profil. Bygger på formatet fra `2026-12-07-flere-boeger`.

1. `scripts/feel.mjs` beregner følelsesmålene fra kap. 7.5 ud fra solverens træk: åbne singler ved start og i snit, første gennembruds placering, højeste teknik-trin, antal teknikker, aha og symmetri. Profilernes opskrifter fra kap. 10 står samme sted som "trin" med betingelser.
2. `scripts/generate-profile-book.mjs` graver med samme loft som banken (rated digging) og beholder kun opgaver, der opfylder profilens opskrift. Æstetens opgaver graves i spejlede par (180°), så de givne tal er symmetriske. Fast seed, ca. 30 s.
3. Seks profiler i kap. 10's rækkefølge: Nybegynder, Afslapper, Klatrer, Lynløser, Ekspert og Æstet (engelsk: Newcomer, Relaxer, Improver, Speed solver, Expert, Aesthete, som i paperet). Fire opgaver pr. profil og otte til Klatreren, én pr. trin på stigen i kap. 10.4. I alt 28 opgaver med id'erne `f01`–`f28`.
4. Alle opgaver i fase 2 og 3 har mindst 3 åbne singler ved start (forbedring 4 i kap. 9.8).
5. Bogen står efter "Opgavebogen" i `data/books.json`.
