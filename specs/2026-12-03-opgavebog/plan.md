# Opfølgning: opgaveafsnittet som en opgavebog – plan

Ejeren ønskede, at opgaveafsnittet giver fornemmelsen af en sudoku-bog med 900 opgaver, at filterknapperne fylder mindre (de fyldte 2/3 af en iPhone 12-skærm), filtre for løst og i gang, en dato på løste opgaver og én sætning om, hvor navnet Snyder kommer fra. Det er en designjustering af F5, ikke et nyt byggetrin.

1. `#picker` bliver en bog: cremefarvet papir (mørkt, varmt papir i mørkt tema), en ryg i logoets marineblå, stablede sidekanter og et orange bogmærke. Titlen "Opgavebogen" og undertitlen med bankens størrelse står med systemets serif-skrift.
2. Listen ligner en indholdsfortegnelse: linjer mellem rækkerne i stedet for knapbokse. Rækkerne er stadig mindst 44 px høje.
3. Filterknapperne bliver små piller (30 px). Fase-knapperne viser kun tallet under overskriften "Fase", og Fase og Status står på samme linje.
4. Ny filtergruppe Status: "✓ Løst" og "✎ I gang". Logikken ligger i `bank.js` (`filterPuzzles` med `status` og `statusOf`) og `progress.js` (`isStarted`, `solvedAt`, `isPlaying`).
5. Løste opgaver viser "✓ løst 2. dec. 2026" (seneste løsning), spil i gang "✎ i gang".
6. "Læs mere om noteformerne" får én sætning om Thomas Snyder.
