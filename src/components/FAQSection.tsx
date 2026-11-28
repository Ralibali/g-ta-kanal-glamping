import { ChevronDown } from "lucide-react";
import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS, fullAddress } from "@/config/business";

type Faq = { q: string; a: string; link?: { href: string; label: string } };

const late = BUSINESS.lateCheckout;
const soldOutSv = BUSINESS.lastSeasonSoldOut.value ? ` Sommaren ${BUSINESS.lastSeasonSoldOut.year} blev fullbokad, så boka gärna i god tid.` : "";
const soldOutEn = BUSINESS.lastSeasonSoldOut.value ? ` Summer ${BUSINESS.lastSeasonSoldOut.year} sold out, so book early.` : "";
const soldOutDe = BUSINESS.lastSeasonSoldOut.value ? ` Der Sommer ${BUSINESS.lastSeasonSoldOut.year} war ausgebucht – buchen Sie frühzeitig.` : "";

const FAQS: Record<"sv" | "en" | "de", { title: string; items: Faq[] }> = {
  sv: {
    title: "Frågor & svar om glamping vid Bergs Slussar",
    items: [
      { q: "Vad kostar glamping vid Bergs Slussar och vad ingår?", a: `Priset beror på datum, tält och antal gäster och visas direkt i bokningskalendern. I priset ingår alltid städning, bäddade sängar med sänglinne, handdukar, el, värme, fläkt, minikylskåp, gasolvärmare samt kaffe, te och en flaska vatten. Frukost, tidig incheckning (${BUSINESS.earlyCheckinPriceSek} kr) och sen utcheckning till kl. ${late.until} (${late.priceSek} kr) finns som tillval.` },
      { q: "Vad är glamping?", a: "Glamping är en kombination av camping och hotellkomfort. Du sover nära naturen i ett tält, men i en riktig bäddad säng med värme, el och minikylskåp – utan packning och utan campingens enkla standard." },
      { q: "Var ligger Bergs Slussar Glamping?", a: `Vi finns på ${fullAddress()}, högt vid Oskars sluss alldeles intill slusstrappan i Berg längs Göta kanal i Östergötland.` },
      { q: "Hur långt är det från Linköping?", a: "Cirka 15 minuter med bil från centrala Linköping. Östgötatrafikens bussar mot Berg och Ljungsbro stannar i närheten." },
      { q: "Hur bokar vi?", a: "Välj datum och antal gäster i bokningskalendern – du ser pris och lediga tält direkt och får bekräftelse via e-post så fort bokningen är klar." },
      { q: "Hur fungerar in- och utcheckning?", a: `Incheckning från kl. ${BUSINESS.checkIn} och utcheckning senast kl. ${BUSINESS.checkOut}. Incheckningen är digital – du får en personlig länk med all information inför ankomst.` },
      { q: "Finns dusch och toalett?", a: "Ja. Ett servicehus med dusch, toalett och skötrum ligger cirka 150 meter från tälten." },
      { q: "Kan barn bo på glampingen?", a: "Absolut. Barn upp till 12 år har rabatterat pris. Tält 1 och 2 har plats för upp till fyra gäster med dubbelsäng och en mindre bäddsoffa för två. Tält 3 har plats för högst två gäster." },
      { q: "När är glampingsäsongen?", a: `Säsongen löper från maj till september. Juli och början av augusti är mest efterfrågade, medan juni och slutet av augusti ger en lugnare vistelse.${soldOutSv}` },
      { q: "Finns det parkering?", a: "Enklast är den allmänna parkeringen vid Berg (liten avgift), en kort promenad från tälten. Vill du parkera gratis finns en pendlarparkering vid infarten till Berg." },
      { q: "Finns det mat och café i närheten?", a: "Ja, vid Bergs slussar finns restauranger och caféer. Frukost från Boställets Vedugnsbageri kan läggas till som tillval och levereras runt 08:30." },
      { q: "Får vi ta med husdjur?", a: "Hör av dig innan du bokar om du vill ta med husdjur – det kan gå att ordna efter överenskommelse." },
      { q: "Vilka avbokningsregler gäller?", a: `Kostnadsfri avbokning mer än ${BUSINESS.freeCancellationDays} dagar före ankomst. 3–5 dagar före ankomst återbetalas 50 %, därefter sker ingen återbetalning. Med avbokningsskydd (399 kr) får du full återbetalning ända fram till ankomstdagen.`, link: { href: "/bokningsvillkor", label: "Läs alla bokningsvillkor →" } },
      { q: "Pågår det byggarbeten i närheten?", a: "Göta kanalbolag bygger ett besökscentrum med utställning, restaurang och café vid Bergs slussar som planeras öppna sommaren 2027. Fram till dess pågår arbeten i närheten och utsikten kan tillfälligt begränsas av en arbetsväg, men själva arbetet stör inte vistelsen." },
      { q: "Kan man köpa presentkort?", a: "Ja. Välj belopp på presentkortssidan så får du ett presentkort att ge bort – mottagaren väljer själv datum under säsongen.", link: { href: "/presentkort", label: "Till presentkorten →" } },
      { q: "Är ni samma verksamhet som Bergs Slussar Vandrarhem?", a: "Nej. Bergs Slussar Glamping (Go Glamping Sweden) är en fristående glampinganläggning som drivs av Aurora Media AB. Vi ägs inte av, är inte en del av och samarbetar inte affärsmässigt med Bergs Slussar Vandrarhem eller andra boenden vid slussarna – vi delar bara den vackra platsen vid Göta kanal." },
    ],
  },
  en: {
    title: "Questions & answers about glamping at Bergs Slussar",
    items: [
      { q: "What does it cost and what's included?", a: `The price depends on dates, tent and number of guests and is shown instantly in the booking calendar. Always included: cleaning, made-up beds with linen, towels, electricity, heating, fan, mini fridge, gas heater, coffee, tea and a bottle of water. Breakfast, early check-in (${BUSINESS.earlyCheckinPriceSek} SEK) and late check-out until ${late.until} (${late.priceSek} SEK) are available as add-ons.` },
      { q: "What is glamping?", a: "Glamping combines camping with hotel comfort. You sleep close to nature in a tent, but in a real made-up bed with heating, electricity and a mini fridge – no gear to bring." },
      { q: "Where is Bergs Slussar Glamping?", a: `${fullAddress()}, Sweden – high above Oskar's Lock, right next to the Berg lock staircase on the Göta Canal in Östergötland.` },
      { q: "How far is it from Linköping?", a: "About 15 minutes by car from central Linköping. Östgötatrafiken buses towards Berg and Ljungsbro stop nearby." },
      { q: "How do check-in and check-out work?", a: `Check-in from ${BUSINESS.checkIn}, check-out by ${BUSINESS.checkOut}. Check-in is digital – you'll receive a personal link with all the details before arrival.` },
      { q: "Are there showers and toilets?", a: "Yes. A service house with showers, toilets and baby changing is about 150 metres from the tents." },
      { q: "Are children welcome?", a: "Of course. Children up to 12 get a reduced price. Tents 1 and 2 sleep up to four guests (double bed plus a small sofa bed for two); tent 3 sleeps two." },
      { q: "When is the glamping season?", a: `The season runs from May to September. July and early August are the busiest; June and late August are calmer.${soldOutEn}` },
      { q: "Is there parking?", a: "The easiest option is the public car park at Berg (small fee), a short walk from the tents. Free parking is available at the commuter car park at the entrance to Berg." },
      { q: "Is there food nearby?", a: "Yes, there are restaurants and cafés at Bergs Slussar. Breakfast from Boställets Vedugnsbageri can be added and is delivered around 8:30." },
      { q: "Can we bring pets?", a: "Please contact us before booking if you'd like to bring a pet – it may be possible by arrangement." },
      { q: "What is the cancellation policy?", a: `Free cancellation more than ${BUSINESS.freeCancellationDays} days before arrival. 3–5 days before arrival 50% is refunded; after that there is no refund. With cancellation protection (399 SEK) you get a full refund up to the day of arrival.`, link: { href: "/bokningsvillkor", label: "Full booking terms (Swedish) →" } },
      { q: "Is there construction nearby?", a: "The Göta Canal Company is building a visitor centre with an exhibition, restaurant and café at Bergs Locks, scheduled to open in summer 2027. Until then there is construction nearby and the view may be partly limited by a work road, but the work does not disturb your stay." },
      { q: "Are you the same business as Bergs Slussar Vandrarhem (hostel)?", a: "No. Bergs Slussar Glamping (Go Glamping Sweden) is an independent glamping site operated by Aurora Media AB, not owned by or affiliated with Bergs Slussar Vandrarhem or any other lodging at Bergs Slussar." },
    ],
  },
  de: {
    title: "Fragen & Antworten zum Glamping an den Bergs Slussar",
    items: [
      { q: "Was kostet es und was ist inklusive?", a: `Der Preis hängt von Datum, Zelt und Gästezahl ab und wird sofort im Buchungskalender angezeigt. Immer inklusive: Endreinigung, bezogene Betten, Handtücher, Strom, Heizung, Ventilator, Minikühlschrank, Gasheizstrahler sowie Kaffee, Tee und eine Flasche Wasser. Frühstück, früher Check-in (${BUSINESS.earlyCheckinPriceSek} SEK) und später Check-out bis ${late.until} Uhr (${late.priceSek} SEK) sind zubuchbar.` },
      { q: "Was ist Glamping?", a: "Glamping verbindet Camping mit Hotelkomfort. Sie schlafen naturnah im Zelt, aber in einem echten, bezogenen Bett mit Heizung, Strom und Minikühlschrank – ohne Ausrüstung mitzubringen." },
      { q: "Wo liegt Bergs Slussar Glamping?", a: `${fullAddress()}, Schweden – oberhalb der Oskar-Schleuse, direkt neben der Schleusentreppe von Berg am Göta-Kanal in Östergötland.` },
      { q: "Wie weit ist es von Linköping?", a: "Etwa 15 Minuten mit dem Auto vom Zentrum Linköpings. Busse von Östgötatrafiken Richtung Berg und Ljungsbro halten in der Nähe." },
      { q: "Wie funktionieren Check-in und Check-out?", a: `Check-in ab ${BUSINESS.checkIn} Uhr, Check-out bis ${BUSINESS.checkOut} Uhr. Der Check-in ist digital – Sie erhalten vor der Anreise einen persönlichen Link mit allen Informationen.` },
      { q: "Gibt es Duschen und Toiletten?", a: "Ja. Ein Servicehaus mit Duschen, WC und Wickelraum liegt etwa 150 Meter von den Zelten entfernt." },
      { q: "Sind Kinder willkommen?", a: "Natürlich. Kinder bis 12 Jahre zahlen einen ermäßigten Preis. Zelt 1 und 2 bieten Platz für bis zu vier Gäste (Doppelbett und kleines Schlafsofa für zwei), Zelt 3 für zwei." },
      { q: "Wann ist Glamping-Saison?", a: `Die Saison läuft von Mai bis September. Juli und Anfang August sind am gefragtesten, Juni und Ende August ruhiger.${soldOutDe}` },
      { q: "Gibt es Parkplätze?", a: "Am einfachsten ist der öffentliche Parkplatz in Berg (kleine Gebühr), wenige Gehminuten von den Zelten. Kostenlos parken Sie auf dem Pendlerparkplatz an der Einfahrt nach Berg." },
      { q: "Gibt es Essen in der Nähe?", a: "Ja, an den Bergs Slussar gibt es Restaurants und Cafés. Frühstück von Boställets Vedugnsbageri ist zubuchbar und wird gegen 8:30 Uhr geliefert." },
      { q: "Dürfen Haustiere mit?", a: "Bitte kontaktieren Sie uns vor der Buchung, wenn Sie ein Haustier mitbringen möchten – nach Absprache ist es eventuell möglich." },
      { q: "Wie sind die Stornierungsbedingungen?", a: `Kostenlose Stornierung mehr als ${BUSINESS.freeCancellationDays} Tage vor Anreise. 3–5 Tage vorher werden 50 % erstattet, danach keine Erstattung. Mit Stornoschutz (399 SEK) erhalten Sie den vollen Betrag bis zum Anreisetag zurück.`, link: { href: "/bokningsvillkor", label: "Buchungsbedingungen (Schwedisch) →" } },
      { q: "Wird in der Nähe gebaut?", a: "Die Göta-Kanal-Gesellschaft baut an den Bergs-Schleusen ein Besucherzentrum mit Ausstellung, Restaurant und Café, das im Sommer 2027 eröffnen soll. Bis dahin wird in der Nähe gebaut und die Aussicht kann durch eine Baustraße eingeschränkt sein – die Arbeiten stören Ihren Aufenthalt jedoch nicht." },
      { q: "Gehören Sie zur Jugendherberge Bergs Slussar Vandrarhem?", a: "Nein. Bergs Slussar Glamping (Go Glamping Sweden) ist ein unabhängiger Glampingplatz, betrieben von Aurora Media AB, und gehört nicht zu Bergs Slussar Vandrarhem oder anderen Unterkünften an den Schleusen." },
    ],
  },
};

const FAQSection = () => {
  const lang = useLang();
  const { title, items } = FAQS[lang];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section id="faq" className="py-24 md:py-32 scroll-mt-16" style={{ background: "var(--section-gradient)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container max-w-3xl">
        <ScrollReveal className="text-center mb-14">
          <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">FAQ</p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">{title}</h2>
        </ScrollReveal>

        <div className="space-y-3">
          {items.map((faq, index) => {
            const open = openIdx === index;
            const panelId = `faq-panel-${index}`;
            return (
              <div key={faq.q} className="bg-card rounded-2xl border border-border/50 overflow-hidden hover:shadow-md transition-shadow">
                <h3 className="m-0">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(open ? null : index)}
                    aria-expanded={open}
                    aria-controls={panelId}
                    className="w-full flex items-center justify-between p-6 text-left"
                  >
                    <span className="font-serif text-lg font-semibold text-foreground pr-4">{faq.q}</span>
                    <ChevronDown className={`text-accent shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} size={20} aria-hidden="true" />
                  </button>
                </h3>
                <div id={panelId} className={`grid transition-all duration-300 ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <div className="px-6 pb-6 text-muted-foreground leading-relaxed">
                      {faq.a}
                      {faq.link && (
                        <>
                          {" "}
                          <a href={faq.link.href} className="text-accent font-medium underline underline-offset-4 hover:no-underline">
                            {faq.link.label}
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
