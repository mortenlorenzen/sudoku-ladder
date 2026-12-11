# Bogstatus og færre folder – validering

- `tests/unit/books.test.mjs`: `bookPhases`, `phaseSpan` og `bookProgress` (ikke startet, i gang, løst).
- `tests/unit/library.test.mjs`: katalogets `phases` passer med hver bogs opgaver; ugyldige faser afvises.
- `tests/browser/books.spec.mjs`: omslaget viser fase og "Ikke startet", og "✎ I gang" efter en løst opgave; tilgængeligt navn med fase og status.
- `tests/browser/library.spec.mjs`: rækkerne viser "Fase 3 · Ikke startet" (Ekspert), "Fase 1–3 · …" (Forbedrer og Øvebogen).
- `tests/browser/picker.spec.mjs`: ingen `details` i "Noteformer og faser"; teksterne står under deres noteform.
- `tests/browser/om.spec.mjs`: ingen `details` på Om-siden; "Teknikken bag" er synlig.
- `./run-tests.sh` grøn lokalt og CI-checket `test` grønt.
