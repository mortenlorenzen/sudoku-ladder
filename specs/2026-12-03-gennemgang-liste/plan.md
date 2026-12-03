# Opfølgning: løste opgaver og gennemgang som liste – plan

Ejeren ønskede to ting: (1) at et tryk på en løst opgave i opgavebogen viser løsningen, så "Gennemgå løsningen" kan åbnes igen, mens det stadig er muligt at spille forfra, og (2) at gennemgangen viser en liste over alle trin med teknikken, så man kan vælge det trin, man vil studere, i stedet for at bladre gennem dem ét ad gangen. Det er en justering af F19 og F20, ikke et nyt byggetrin.

1. `app.js`: at vælge en opgave følger nu reglen "spil i gang fortsætter, løst opgave vises løst, ellers som gemt". Er det løste spil ikke længere gemt (fordi man har trykket "Spil forfra" uden at skrive noget), vises løsningen i Pen ud fra opgavens `solution` og det seneste resultat.
2. `review.js`: knappen "Spil forfra" står ved "Gennemgå løsningen". Den starter et nyt spil; resultatet bliver.
3. `review.js`: gennemgangen får en liste over alle trin (nummer, teknik og bogstav, og trækket på en linje under). Et tryk på et trin viser brættet på det trin. Piller over listen ("Alle", "Naked Single (c) · 12" osv.) viser kun én tekniks trin, og pilene bladrer så mellem de trin.
4. `hints.js`: `reviewTechniques` og `reviewIndexes` (ren logik) giver pillerne og listens trin.
5. CSS: listen står ved siden af brættet, når der er plads (≥ 700 px), ellers over brættet, så et valgt trin ses lige nedenunder. Listens rækker er mindst 44 px høje (F14).
