# Filtre i alle bøger – validering

- `tests/browser/books.spec.mjs`: Øvebogen har fase-, status- og teknikfilter; testbogen med tre faser har fase og status, men ikke teknik.
- `tests/browser/library.spec.mjs`: Ekspert (kun fase 3) har statusfilter, men hverken fase- eller teknikfilter.
- `./run-tests.sh` grøn lokalt og CI-checket `test` grønt.
