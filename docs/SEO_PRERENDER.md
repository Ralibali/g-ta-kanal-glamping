# SEO, förrendering och prestanda

Gäller goglampingsweden.se från och med november 2026.

## Så fungerar det

1. `vite build` bygger klienten. Varje sida är en egen fil (code splitting i `src/App.tsx`), så startsidan laddar inte adminpanelen, städportalen, PDF-bibliotek eller Supabase.
2. `scripts/generate-editorial.mjs` skriver bloggens redaktionella artiklar (oförändrat flöde, se `content/editorial/README.md`).
3. `scripts/prerender.mjs` renderar alla publika sidor med React och skriver färdig HTML till `dist/<adress>/index.html`, med titel, beskrivning, canonical, hreflang, Open Graph och JSON-LD i `<head>`. Äldre blogginlägg som redaktionsflödet inte skriver ut förrenderas också. Webbläsaren hydrerar sidan (`src/main.tsx`).

Gäst-, personal- och adminsidor förrenderas inte. De får `dist/index.html` som reserv; ett litet skript i `<head>` döljer startsidans innehåll där tills rätt sida har ritats.

Ett fel i förrenderingen stoppar aldrig Lovable-bygget – sajten fungerar då som vanlig SPA. I GitHub Actions är `PRERENDER_STRICT=1` satt, så att fel syns i PR:en.

## Regler när du ändrar sajten

- **Titlar och beskrivningar** sätts bara i `src/seo/routes.ts`. Sätt inte `document.title`, meta-taggar eller Helmet i sidkomponenter (blogginläggen är undantaget).
- **Ny publik sida:** lägg till en `Route` och en rad i `ROUTE_MODULES` i `src/App.tsx`, samt en post med `prerender: true` och `source` i `ROUTE_SEO`. Lägg till adressen i `public/sitemap.xml`. Testet `src/seo/seo.test.ts` kontrollerar att allt hänger ihop.
- **Ny gäst-/personalsida:** lägg till sökvägen i `PRIVATE_PATHS` (noindex) och i `public/robots.txt`, och slå in sidan med `p(...)` i `App.tsx`.
- **Fakta** (adress, tider, priser, betyg, säsong) finns i `src/config/business.ts`. Ändra där – sidor, JSON-LD och förrenderad HTML följer med.
- Komponenter som förrenderas måste rendera samma sak på servern som i webbläsaren vid första renderingen. Läs `window`, `localStorage`, datum o.d. i `useEffect`, inte direkt i renderingen.
- Använd `ScrollReveal` för in-toning (innehållet är synligt utan JavaScript). Undvik framer-motion på publika sidor – det kostar ~40 kB.

## Ägarens att-göra

- Sätt `fromPricePerNightSek` i `src/config/business.ts` när priserna för 2027 är klara (visas då som "Från X kr/natt" överallt).
- Kontrollera att citaten i `TestimonialSection.tsx` är ordagranna gästomdömen.
- Uppdatera `googleRating` när snittbetyget på Google ändras.

## Presentkort (Stripe)

- Produkten "Presentkort – Bergs Slussar Glamping" (`prod_ViHR3seItaTkzg`) har fyra betallänkar: 1 000, 2 000 och 3 000 kr samt valfritt belopp (500–20 000 kr). Länkarna ligger i `GIFT_CARD.paymentLinks`.
- Kassan frågar efter mottagarens namn (obligatoriskt), hälsning och mottagarens e-post (valfria). Svaren syns på betalningen i Stripe under "Anpassade fält".
- Betalningarna har `metadata.type = giftcard`, beskrivningen "Presentkort … – Bergs Slussar Glamping" och visas som `AURORAMEDI* GLAMPING` på kortutdraget.
- Efter betalning hamnar köparen på `/presentkort/tack` (noindex). Webhooken `stripe-webhook` hittar inga tillvalsordrar för presentkortsköp och lämnar dem orörda (svarar 200).
- Presentkortet skapas och mejlas manuellt inom 24 timmar – till mottagarens e-post om den är ifylld, annars till köparen.
