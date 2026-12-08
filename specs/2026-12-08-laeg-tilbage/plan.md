# Læg tilbage i Biblioteket – plan

Trin R5 fra UI/UX-reviewet (`specs/roadmap.md`, "Ny struktur"). Ejeren vil kunne arkivere bøger, som man har hentet og er færdig med.

1. Under opgavelisten i en hentet biblioteksbog står knappen "Læg tilbage i Biblioteket". Indbyggede bøger har den ikke.
2. Bogen forsvinder fra "Mine bøger", men opgaverne og fremskridtet bliver i browseren. Valget gemmes for sig i `sudoku-ladder.shelf` (`createShelfStore`), så det også kan bruges til indbyggede bøger i trin R6. Biblioteket siger: "Bogen ligger i Biblioteket igen, med dit fremskridt."
3. "Åbn" i Biblioteket tager bogen frem igen. Et `?bog=`-link gør det samme.
4. Lå den aktuelle opgave i bogen, åbnes næste bog på reolen og dens første uløste opgave.

Navnet: reviewet foreslog "Læg på hylden", men "Mine bøger" ligner allerede en hylde, så "Læg tilbage i Biblioteket" siger tydeligere, hvor bogen bliver af.
