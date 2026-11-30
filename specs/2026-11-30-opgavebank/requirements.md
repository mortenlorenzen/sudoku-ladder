# Byggetrin 4: Opgavebank – krav

| ID | Krav (fra PRD) | Hvordan trin 4 opfylder det |
|---|---|---|
| F1 | Appen leveres med en opgavebank (`data/puzzles.json`), genereret i forvejen af et Node-script og committet (6.1) | `scripts/generate-puzzles.mjs` skriver `data/puzzles.json` med 300 fase 1-opgaver. Filen er committet og kopieres ind i `_site`. Appen henter den med en relativ sti |
| F2 (generator) | Præcis én løsning, tjekket med `countSolutions`; opgaver, der kræver gæt eller andre teknikker, afvises af generatoren | Generatoren beholder kun fjernelser, hvor `countSolutions() = 1`, og kun opgaver, som `rate()` giver fase 1. Solveren gætter aldrig |
| F5 | Vælgeren filtrerer efter fase og efter ét eller flere tags, sorterer efter fase og derefter `phase_breaks`, og markerer løste opgaver | Filterknapper for de faser og tags, der findes i banken (tags i tabellens rækkefølge). Flere faser: en af dem. Flere tags: opgaven skal have dem alle. Sortering: fase, `phase_breaks`, `id`. Løste opgaver får "✓ løst" og en baggrund (N8) |
| 6.1 | Fast seed; banktest, der vurderer hele banken igen og fejler ved afvigelse i fase, tags, `phase_breaks`, `steps` eller løsning, eller hvis en opgave ikke har præcis én løsning. `id` ændres aldrig; tidsgrænse 30 minutter | Banktesten i `tests/unit/bank.test.mjs`. Generatoren tilføjer kun og bevarer eksisterende id'er, og den stopper ved tidsgrænsen. En test kører generatoren igen og kræver, at resultatet er identisk med den committede fil |
| 6.3 | Datamodellen: `id`, `givens`, `solution`, `phase`, `phase_breaks`, `techniques`, `steps`; et array sorteret efter `id` | Hver opgave har præcis disse felter i denne rækkefølge. `p0001` er eksemplet fra 6.3 med præcis datamodellens værdier |
| 11.1 | 300 opgaver pr. fase | Fase 1 har 300. Fase 2 og 3 kommer med solveren i trin 6 |

Afgrænsning: Løste opgaver huskes kun, mens siden er åben. De gemmes i browseren sammen med resten af fremskridtet i trin 7 (F20).

**Færdig når:** banken har præcis 300 fase 1-opgaver, og banktesten er grøn.
