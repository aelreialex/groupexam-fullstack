# Nisses Korvmoj – instruktioner till opponeringsgruppen

Hej! Här finns länkar, testkonton och förslag på hur ni kan testa vårt projekt.

Nisses Korvmoj är en webbapp för att beställa mat. Appen har en kundvy samt vyer för personal och administratörer.

## Länkar

- **Webbappen:** [Öppna Nisses Korvmoj](https://nisses-korvmoj.vercel.app/)
- **Källkod:** [Öppna GitHub-repot](https://github.com/aelreialex/groupexam-fullstack)

Använd den publicerade webbappen för att testa funktionerna. Ingen lokal installation behövs för det.

## Hitta till personal- och admininloggningen

1. Öppna webbappens startsida och scrolla längst ner.
2. Klicka på den lilla nyckelikonen till höger om texten **STORTORGET • SEDAN ALLTID** i sidfoten. Den är markerad med en grön pil på bilden nedan.
3. Logga in med testkontot för den roll ni vill granska.

![Grön pil som visar nyckelikonen till inloggningen i startsidans sidfot](./Admin_login02.png)

## Testkonton

| Roll | E-post eller användarnamn | Lösenord |
| --- | --- | --- |
| Personal | bunnypersonal | sheriffs |
| Admin | bunny | sheriffs |

## Förslag på testflöden

### Beställ som kund

1. Öppna menyn och välj en produkt.
2. Testa de anpassningar som finns och lägg produkten i varukorgen.
3. Kontrollera innehållet i varukorgen. Testa att ändra antal och ta bort en produkt.
4. Gå vidare till checkout och genomför en testbeställning enligt betalningsinstruktionerna nedan.
5. Följ beställningens status i ordervyn.

### Hantera en beställning som personal

1. Skapa en testbeställning som kund. Behåll gärna kundens ordervy öppen i en separat flik eller ett separat fönster.
2. Logga in med personalkontot.
3. Leta upp testbeställningen och kontrollera att produkter och anpassningar visas korrekt.
4. Uppdatera beställningens status.
5. Kontrollera hur statusändringen visas i kundens ordervy.

### Testa adminvyn

1. Logga in med adminkontot.
2. Öppna adminvyn.
3. Testa följande funktioner:
   - Översikt:
   Här kan man lägga till personal och hantera personal. Ni får testa att inaktivera och byta behörighet som ni vill. 
   DEN ENDA NU INTE FÅR RÖRA ÄR NISSE!!!!
   - Meny & lunch:
   Här kan du justera menyn som du vill. Men det kan vara max 3st på lunch.

## Betalning vid testbeställning

Du kan skriva in din riktiga email-adress, för att kunna testa email-kvittot (hamnar ofta i skräpposten). I övrigt så är det bara test varianten av Stripe, inga pengar dras testkonto-uppgifter kommer nedan. Klicka i att betala med kort.

| Kontaktinformation | Testvärde |
| --- | --- |
| E-post: | här kan du skriva in din mail om du vill testa email-funktionen (Eller skicka det till nån du hatar) | 
| Fullständigt namn: | Det namn som kommer på ordern |

| Kort-uppgifter | Testvärde |
| --- | --- |
| Kortnummer | 4242 4242 4242 4242 |
| Utgångsdatum | 02/28 |
| CVC | 123 |
| Namn på kortet | Adam(spelar ingen roll) |

## Kända begränsningar

- Vi är medvetna om att vercel uppdaterar långsamt, så är man tillräckligt snabb, så kan man lägga 4 menyer på lunchen.
- Man kan ta bort Nisse som admin, för vi har inte hunnit lägga till en check i backend för detta. (Ta INTE bort Nisse som admin!!!)
- AI kan vara lite begränsad i hur många förfrågningar den kan ta emot. 


Tack för att ni testar och granskar vårt projekt!
