# Byggetrin 7: Offline og tilstand – krav

| ID | Krav (fra PRD) | Hvordan trin 7 opfylder det |
|---|---|---|
| F20 | Spil, noter, fortryd-historik, tid, hints, egne opgaver, indstillinger og statistikkens data gemmes i localStorage efter hver handling. Tiden tæller kun, mens siden er synlig, og opgaven ikke er løst | Hvert spil under `sudoku-ladder.game.<id>` (tal, noter, historik, gentag, noteform, tid, hints, hintniveau, notationsniveau), sidste opgave under `sudoku-ladder.current`, løsninger under `sudoku-ladder.results`, indstillinger (håndskrift, Snyder-tjek, Vis fejl) under `sudoku-ladder.settings.*`. Gemmes efter hver handling, når siden skjules og ved `pagehide`. Uret står stille, når siden er skjult, og når opgaven er løst. Egne opgaver kommer i trin 8 (F6) |
| F21 | Eksport/import som én JSON-fil med `schema_version`; import viser indholdet og erstatter ved bekræftelse; ukendt eller ugyldigt format afvises uden ændringer; påmindelse efter en løsning, når sidste eksport er over 14 dage gammel eller aldrig sket | `backup.js` og `progress.js`. Filen har `schema_version: 1`. Importen viser dato, spil i gang og løste opgaver, og kræver "Erstat". Hvert spil og resultat tjekkes, før noget ændres |
| F23 (data) | Tid, antal hints, højeste niveau pr. hint og højeste notationsniveau pr. opgave | Gemmes i spillet og som et resultat pr. løsning (`solved_at`, `time_ms`, `hints`, `notation`). Visningen er trin 8 |
| N1 | Service worker cacher app, sprogfil og bank ved første besøg; åbner i flytilstand, også med `?p=`; "Ny version – genindlæs" | `sw.js` med versioneret cache og cache først; sider slås op uden query-streng; en ny version venter, til spilleren trykker på knappen |
| N2 | Manifest og ikoner inkl. `apple-touch-icon` som PNG | `manifest.webmanifest`, ikoner 180, 192 og 512 px |
| N5 | Appens egne filer under 1 MB; alt, der caches, under 3 MB | Måles i `offline.spec.mjs` (ca. 480 KB og 1,4 MB) |

**Færdig når:** Playwright spiller, går offline, genindlæser og finder spillet bevaret (PRD 7, trin 7).
