# Triage 1 min

Mobilanpassat, fristående **övningsutkast** för individuell masskadetriage. Första versionen är inte medicinskt validerad eller godkänd för skarp användning och är inte en officiell produkt från Socialstyrelsen.

**App:** https://denniswessman-hub.github.io/triage-1min/

## Användning

1. Läs sållningsordningen och bedöm en person i taget.
2. Bekräfta att blödning och luftväg bedömts och åtgärdats vid behov.
3. Besvara modellens frågor med Ja eller Nej.
4. Läs kategori, motivering och eventuella begränsningar.
5. Välj **Nästa person** för en helt tom bedömning. **Bedöm på nytt** behåller personnumret i räknaren men tömmer alla svar.

Personnumreringen är endast en tillfällig räknare, inte en identifiering eller journal. Inga bedömningar lagras, exporteras eller skickas till någon server. Omladdning återställer person 1. Ingen analysmätning eller externa teckensnitt används. GitHub kan som webbvärd behandla vanliga anslutningsuppgifter.

## Källor och avgränsning

- [Socialstyrelsens publikation, artikelnummer 2025-12-9944](https://www.socialstyrelsen.se/publikationer/nationellt-system-for-prehospitalt-masskadetriage-2025-12-9944/), publicerad 2025-12-01.
- [Originalalgoritm](https://www.socialstyrelsen.se/contentassets/8119993936674824b2bec652893349e7/2025-12-9944.pdf).
- [Utbildningsmaterial och talarmanus](https://www.socialstyrelsen.se/contentassets/8119993936674824b2bec652893349e7/2025-12-9944-nationellt-masskadetriage.pptx), uppdaterat 2025-11-27, särskilt bild 4–5, 9–17.

Källorna kontrollerades 2026-09-24. Användarens bild överensstämmer med den publicerade algoritmen. Frågornas ordning och Ja/Nej-grenar följs. Stödtexter sammanfattar talarmanuset. Alla tre kontrollfrågor måste vara Ja innan frågan om mindre skador visas. Att kunna gå klassificerar aldrig automatiskt någon som grön.

**Medicinskt ansvarig beslutar om användning av Livlös och Avvakta** (utbildningsmaterial bild 5). Algoritmens svarta gren visas med uttrycklig begränsning: Livlös innebär inte fastställt dödsfall och appen avgör inte om HLR ska avstås. Blåvit tilldelas aldrig automatiskt. Den kan visas från röd gren enbart efter bekräftelse av ett medicinskt beslut för personen. Detta är en uppgift från användaren, ingen verifiering av behörighet eller beslut.

Medicinsk bedömning, lokal inriktning, utbildning och löpande ombedömning krävs. Särskilda flöden för kemiska händelser och traumatisk asfyxi ingår inte. Cirka en minut är en riktlinje; appen har ingen automatisk timeout. Innan verksamhetsbruk behövs medicinsk innehållsgranskning, användbarhetsprövning, bedömning av tillämpliga krav och godkännande av ansvarig verksamhet.

## Installera och offline

Öppna appen i Safari (iPhone) eller Chrome (Android), lägg till på hemskärmen. Vänta tills **Redo för offline** visas. Testa därefter i flygplansläge. Tjänstetelefonens inställningar kan begränsa installation. Källänkar behöver internet.

Appens egna filer lagras i en lokal offlinecache. Svar sparas inte. En ny appversion väntar tills alla gamla appfönster stängts, så att en pågående bedömning inte byter version. Offlinefunktion är beroende av att webbläsaren tillåter och behåller lagringen.

## Utveckling och publicering

Statisk HTML, CSS och JavaScript utan externa beroenden eller byggsteg. Kör en lokal webbserver och öppna index.html via localhost (inte file://). Automatiska tester: `node --test tests/model.test.js`. Syntaxkontroll: `node --check app.js` och `node --check sw.js`.

GitHub Pages: `main`, rotmappen `/`. `.nojekyll` används. Vid en ny version uppdateras versionsnummer i gränssnitt, package.json och cache-namnet i sw.js. Publicera endast detta repo, inte överordnade kursmappar eller lokala källfiler.
