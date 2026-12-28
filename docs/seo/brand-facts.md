# Bergs Slussar Glamping: fakta för publika sidor

Grundkontroll den 10 december 2026. Priser, husdjur och ordinarie tider kontrollerade på nytt den 18 december 2026 mot [säsongsdata](../../src/data/season.ts), [frågor och svar](../../src/components/FAQSection.tsx) och [webbplatsen](https://goglampingsweden.se/). Läs den aktuella källan igen innan
uppgifter ändras. Boka med datum och hela sällskapet för att se faktisk
tillgänglighet och det aktuella totalpriset.

## Boendet

| Uppgift | Verifierat innehåll | Källa |
| --- | --- | --- |
| Namn | Bergs Slussar Glamping, även Go Glamping Sweden | [Verksamhetsdata](../../src/data/lodging.ts) |
| Företag | Aurora Media AB | [Verksamhetsdata](../../src/data/lodging.ts) |
| Plats | Oscars Slussar 2, 590 77 Vreta Kloster, vid Göta kanal i Berg | [Verksamhetsdata](../../src/data/lodging.ts) |
| Sjöbrisretreatet | Högst fyra gäster. Dubbelsäng och en mindre bäddsoffa för två | [Tältdata](../../src/data/tents.ts), [tältjämförelse](../../src/components/TentComparison.tsx) |
| Naturkärnan | Högst fyra gäster. Dubbelsäng och en mindre bäddsoffa för två | [Tältdata](../../src/data/tents.ts), [tältjämförelse](../../src/components/TentComparison.tsx) |
| Lugnets yta | Högst två gäster. Dubbelsäng | [Tältdata](../../src/data/tents.ts), [tältjämförelse](../../src/components/TentComparison.tsx) |
| Dusch och toalett | Gemensamt servicehus omkring 150 meter från tälten. Inte eget badrum i tältet | [Om boendet](../../src/components/AboutSection.tsx), [FAQ](../../src/components/FAQSection.tsx) |
| I tältet | Bäddade sängar, handdukar, värme, el och minikyl | [Om boendet](../../src/components/AboutSection.tsx), [det som ingår](../../src/components/IncludedSection.tsx) |
| Ordinarie tider | Incheckning från 15.00, utcheckning senast 11.00 | [Verksamhetsdata](../../src/data/lodging.ts), [bokningsvillkor](../../src/pages/BookingTerms.tsx) |
| Frukost 2027 | Erbjuds inte. Gästen kan ta med egen frukost och använda minikylen | [FAQ](../../src/components/FAQSection.tsx), [bokningsvillkor](../../src/pages/BookingTerms.tsx) |
| Hund | Tillvalet Husdjur gäller alla tre tält och kostar 499 kr per bokning under säsongen 2027. Håll hunden kopplad på området. | [FAQ](../../src/components/FAQSection.tsx) |

## Pris, tillval och villkor

- För nätterna 31 maj till och med 29 september 2027 kostar en vardagsnatt 995 kr för en vuxen, 1 995 kr för två, 2 895 kr för tre och 3 495 kr för fyra. Fredag och lördag: 1 495, 2 295, 3 195 och 3 795 kr. Eventnätter: 2 195, 2 695, 3 595 och 4 195 kr. Tre och fyra vuxna ryms i tält 1 och 2. Eventnätterna står i säsongsdata. Samma priser ska ligga som regler i StayBoost. Se [säsongens priser](../../src/data/season.ts) och [bokningssidan](https://goglampingsweden.se/boka). Kontrollera nästa säsong separat.
- Använd bokningens datum, gästantal och valda tillval för totalpriset. Länka
  till bokningssidan; skapa inte ett nytt fast familjepris från frånpriset.
  Se [bokningsavsnittet](../../src/components/BookingSection.tsx).
- Ändra inte tillvalspriser från äldre innehåll eller minnesanteckningar.
  De aktuella priserna behöver stämmas av med anläggningens bokningskonfiguration
  och [bokningsvillkoren](../../src/pages/BookingTerms.tsx).
- Tillgänglighet avgörs av kalendern. Lova inte lediga tält, exakta
  säsongsdatum, tidig incheckning eller sen utcheckning utan aktuell kontroll.
- Ändrade uppgifter för 2027 får inte skriva om redan ingångna avtal eller
  historiska bokningar. Se även [StayBoost-integrationen](../STAYBOOST_BOOKING.md).

## Offentliga adresser

| Besökarens nästa steg | Svenska | Engelska | Tyska |
| --- | --- | --- | --- |
| Lediga tält och totalpris | [/boka](https://goglampingsweden.se/boka) | [/en/boka](https://goglampingsweden.se/en/boka) | [/de/boka](https://goglampingsweden.se/de/boka) |
| Bokningsvillkor | [/bokningsvillkor](https://goglampingsweden.se/bokningsvillkor) | [/en/bokningsvillkor](https://goglampingsweden.se/en/bokningsvillkor) | [/de/bokningsvillkor](https://goglampingsweden.se/de/bokningsvillkor) |
| Frågor före bokning | [/kontakt](https://goglampingsweden.se/kontakt) | [/en/kontakt](https://goglampingsweden.se/en/kontakt) | [/de/kontakt](https://goglampingsweden.se/de/kontakt) |

Kontaktadress: hej@goglampingsweden.se. Se
[verksamhetsdata](../../src/data/lodging.ts).

## Publicering

Den här innehållsändringen kräver endast en ny frontendbuild med de statiska
HTML-sidor som bygget genererar. Kör `npm run build` och `npm run test:seo`.
Den kräver inga ändringar i betalningar, bokningsdata eller databasen.
