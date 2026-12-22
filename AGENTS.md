# Bergs Slussar Glamping

Sajten goglampingsweden.se i React, Vite och TypeScript. StayBoost sköter bokningen och visas i en ram på `/boka`. Läs `docs/STAYBOOST_BOOKING.md` innan du ändrar bokningen.

## Arbeta så här

- Läs öppna PR:er som rör samma sida. Har någon redan börjat, fortsätt där.
- Skriv vad gästen ska kunna göra när ändringen är klar. Kör det flödet före ändringen och samma kontroll efter.
- Syns ändringen för gästen, kontrollera den i 390 pixlars bredd och bifoga bilden i PR:en.
- Kör testerna för det du ändrat en gång och hela sviten en gång i slutet: `bun run test`, `bun run build` och `bun run test:seo`. Betalning, databas och utskick kontrollerar du så mycket som behövs.
- Skriv PR:er och svar på svenska.

## Publicering

- En sammanslagen PR syns inte på goglampingsweden.se förrän Christoffer publicerar i Lovable.
- Räkna inte med att databasändringar och funktioner under `supabase/` följer med. Avsluta PR:en med det som ska köras för hand, eller skriv "inget".

## Fasta regler

Christoffer har rättat det här mer än en gång. Följ det utan att fråga.

- Ordinarie utcheckning är kl 11:00. Tidig incheckning och sen utcheckning kostar 399 kr var.
- Ingen frukost under 2027. Erbjud inte frukost för datum 2027, varken i text, tillval, sms eller mejl.
- Lägg inte tillbaka borttagna erbjudanden, som SUP-uthyrning, eller information om besökscentret. `ConstructionNotice.tsx` används inte och ska inte användas.
- Christoffer undertecknar gästtexter, med Bergs Slussar Glamping under namnet. Skriv aldrig "Go Glamping Sweden" eller två namn.
- Bokningen ska ligga inbäddad på sajten och fungera på mobil.
