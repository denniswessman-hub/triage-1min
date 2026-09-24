# Verifiering av utkast 0.1.0

Kontrollerat 2026-09-24. Detta dokument beskriver tekniska kontroller, inte medicinsk validering.

- Källgranskning av den publicerade algoritmen samt utbildningsmaterialets talarmanus, särskilt bild 5 och 13–16.
- Automatiska tester av alla 32 fullständiga svarskombinationer, saknade/ogiltiga svar, ändring av tidigare svar och tomt tillstånd för nästa person.
- Webbläsartest av svart gren, alla tre vägar till röd, gul och grön.
- Blåvit kan inte väljas före bekräftelse av medicinskt beslut. Valet och bekräftelsen är tömda för nästa person.
- Ändring av tidigare svar och ny bedömning kontrollerade. Escape i återställningsdialogen behåller svaren även efter en tidigare bekräftad återställning.
- Desktop samt mobilbredder 390 och 320 pixlar: ingen horisontell överströmning. Primära knappar minst 58 pixlar höga. Färgkategorier har även text.
- Inga konsolfel under de uppkopplade funktionsproven.
- Lokal webbserver stängdes av. Appen laddades om från offlinecache och ett helt flöde till gul kategori slutfördes. Omladdningen återställde person 1 och tomma svar.
- Koden innehåller ingen lagring eller överföring av bedömningssvar, ingen analysmätning och inga externa kodberoenden.

Kvar inför eventuell verksamhetsanvändning: medicinsk granskning, verksamhetens godkännande och praktiskt test på den aktuella tjänstetelefonen, inklusive dess webbläsare, installation och offlinebegränsningar. Det är inte verifierat att appen får eller kan installeras på en viss tjänstetelefon.
