# Mine sudoku-teknikker

Metoden har tre faser (afsnit 1–3): helt rent bræt i starten med a–c, Snyder Notation som den første "nøgle", når brættet går i stå, og fulde noter til allersidst. Teknikkerne har bogstaverne a–g på tværs af faserne.

**Tjekliste:** **a + b** (rent bræt) → **c** (travle felter) → **d** (Snyder Notation ved 2 muligheder i blokke) → **e + f + g** (fulde noter til allersidst)

---

## 1. Helt rent bræt (ingen noter fra start)

### a) Scanning med linje-udelukkelse

*Dækker: Scanning (cross-hatching), Hidden Singles og Pointing Pairs / Box-Line Reduction.*

1. Vælg et hyppigt tal på brættet, og scan blokke, rækker og kolonner for, hvor det mangler.
2. **Kun 1 plads tilbage:** Hvis tallet kun kan stå ét sted i en blok, række eller kolonne, så placer det med det samme (Hidden Single).
3. **I en blok – alle pladser på én linje:** Hvis tallet i en 3×3-blok kun kan stå på én bestemt række eller kolonne, fungerer det som en "usynlig mur" – udeluk tallet fra resten af den række/kolonne i naboblokkene (Pointing Pair/Triple).
4. **På en linje – alle pladser i én blok:** Hvis tallet på en række eller kolonne kun kan stå inde i én bestemt 3×3-blok, så udeluk tallet fra resten af den blok (Box-Line Reduction).

### b) Næsten fulde områder (1–3 tomme felter)

*Dækker: Last Remaining Cells samt Naked/Hidden Singles i små områder.*

1. Find en række, kolonne eller blok, hvor der kun mangler 1–3 tal.
2. Afklar hvilke tal der mangler, og brug krydsende linjer og blokke til at placere dem direkte.

### c) Naked Single (på åbent bræt)

*Dækker: Naked Single.*

- Udvælg et tomt felt i et "travlt" krydsfelt mellem en række, kolonne og blok.
- Tæl de synlige tal i de tre retninger – hvis 8 ud af 9 tal allerede er taget, kan kun det 9. tal stå i feltet.

#### Huskeregler til Naked Singles

I stedet for at tælle fra 1 til 9 i tilfældige felter, så brug disse tre genveje:

1. **"Kryds-og-blok"-reglen (12+ naboer):** Tjek kun et tomt felt, hvis det har mindst 12 udfyldte felter tilsammen i sin række, kolonne og 3×3-blok. Hvis der er færre, er chancen for en Naked Single næsten nul (fordi der vil være gengangere blandt de udfyldte tal).
2. **"Næsten-fuldt kryds" (krydset mangler 2–3 tal):** Find en række og en kolonne, der begge mangler få tal, og kig på præcis det ene felt, hvor de krydser hinanden. Ofte supplerer rækken og kolonnen hinanden, så det sidste tal giver sig selv.
3. **Sæt en finger på 1–9:** Peg på det tomme felt med den ene hånd, og tæl 1 til 9 med øjnene langs rækken, kolonnen og blokken. Stop med det samme, hvis du ser, at to tal mangler – gå straks videre til næste felt i stedet for at regne færdig.

---

## 2. Når brættet går i stå (Snyder Notation)

### d) Snyder Notation (kun 2 muligheder i en blok)

*Dækker: Strategisk notering, der låser op for Pointing Pairs, Hidden Pairs og kædereaktioner.*

1. Scan tallene 1 til 9 igen – men nu skriver du små blyantsnoter (gerne i hjørnerne) i de 3×3-blokke, hvor et tal har **præcis 2** mulige pladser (aldrig ved 3 eller flere).
2. Brug det, der dukker op på brættet:
   - **Ligger de to noter på samme række eller kolonne?** Så har du et visuelt Pointing Pair til at slette muligheder i naboblokkene.
   - **Deler to felter i samme blok de præcis samme to noter** (f.eks. 2 og 9)? Så har du et Hidden Pair, og andre tal kan ikke stå i de to felter.
   - **Placerer du senere et tal i det ene felt**, "skubber" du automatisk det noterede tal over i det andet felt.

---

## 3. Svære opgaver (fulde noter i de sidste felter)

Hvis Snyder Notation heller ikke åbner brættet helt, udfylder du de resterende kandidater i de tomme felter og leder efter:

### e) Naked Pairs / Triples (låste felter)

- Hvis to felter i samme række, kolonne eller blok kun har de samme to kandidater (f.eks. 3 og 8), kan du slette 3 og 8 fra alle andre felter i det område. (Gælder tilsvarende for tre tal i tre felter.)

### f) Hidden Pairs / Triples (skjulte par)

- Hvis to tal i en række, kolonne eller blok kun kan stå i de samme to felter (selvom felterne har andre noter), kan du slette alle de øvrige noter i de to felter. (Gælder tilsvarende for tre tal i tre felter.)

### g) X-Wing

- Når et tal i to forskellige rækker kun kan stå i præcis de samme to kolonner (de fire felter danner et rektangel), kan du slette tallet fra alle andre felter i de to kolonner. (Virker også omvendt fra kolonner til rækker.)
- X-Wing placerer aldrig et tal direkte, men udelukker tallet som mulighed i andre felter, så nye singler eller par dukker op.

#### Huskeregler til X-Wing

En X-Wing er svær at se i et hav af små noter, men bliver nem med disse tre tricks:

1. **Kig efter "2-taller i linjerne" (ikke efter rektangler):**
   - Lad være med at lede efter en firkant fra starten. Scan i stedet ét tal ad gangen og spørg: "Hvilke rækker har kun præcis to muligheder for dette tal?"
   - Kun rækker med præcis 2 muligheder kan indgå i en X-Wing. Når du finder to sådanne rækker, tjekker du bare, om de ligger over/under hinanden i de samme to kolonner.
2. **Husk "Basen og benene":**
   - **Basen** er de to rækker (eller kolonner), hvor tallet kun har 2 pladser.
   - **Benene** er de to modsatte linjer, hvor du må slette tallet.
   - Huskeregel: Du finder X-Wing'en på rækkerne → du sletter i kolonnerne (og omvendt).
3. **Brug din Snyder Notation (metode d):**
   - **Mønsteret:** Et tal står som Snyder-par i to blokke over hinanden. Hvert par ligger vandret på én række, og begge par står i **præcis de samme to kolonner**.
   - **Det er sikkert, ikke kun et spor:** Tallet skal stå én gang i hver blok, og de to blokke kan ikke bruge samme kolonne. Derfor er begge kolonner "brugt" af de to blokke.
   - **Slet:** Fjern tallet fra de to kolonner i den tredje blok i samme blok-søjle.
   - **Omvendt:** Lodrette par i to blokke ved siden af hinanden, i præcis de samme to rækker → slet tallet fra de to rækker i den tredje blok.
   - **Begrænsning:** En klassisk X-Wing, hvor de fire hjørner ligger i fire forskellige blokke, kan Snyder-noterne ikke vise. Den skal findes med trick 1.

---

## 4. Hurtig opsummering af huskereglerne

- **Naked Single:** Tjek kun felter med 12+ udfyldte naboer i række + kolonne + blok.
- **X-Wing:** Scan ét tal ad gangen, og led kun efter rækker (eller kolonner) med præcis 2 noter.

---

## 5. Om metoden

Metoden er stort set identisk med den, som erfarne sudokuløsere og konkurrencespillere bruger, når de løser brætter med så få noter som muligt.

**Det klassiske "ekspert-flow":**

- **Scanning & Hidden Singles først (a + b):** Stærke løsere starter med at scanne hyppige tal uden noter og færdiggøre næsten fulde områder, fordi det er hurtigst for hjernen.
- **Pointing Pairs i hovedet (udvidelsen i a):** Rutinerede spillere bruger usynlige "mure" til at udelukke tal i naboblokke uden at skrive noget ned.
- **Snyder Notation som næste trin (d):** Opfundet af den 3-dobbelte verdensmester Thomas Snyder netop for at undgå fulde noter så længe som muligt.
- **Fulde noter til sidst (e–g):** Selv topspillere fylder først alle kandidater ud på svære opgaver, når Snyder-noterne ikke længere giver nye tal.

**Mit personlige twist:**

- **Jeg venter med Snyder Notation, til jeg går i stå.** Mange spillere skriver Snyder-noter allerede under første gennemgang (mens de scanner i a) for at spare en ekstra gennemgang af brættet. Jeg holder brættet 100 % rent så længe som muligt og tager først blyanten frem i fase 2 (d). Det kræver lidt mere hukommelse i starten, men giver en ekstra ren og tilfredsstillende løseoplevelse.
