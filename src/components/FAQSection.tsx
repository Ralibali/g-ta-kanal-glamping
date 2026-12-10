import { useLang, t } from "@/i18n/LanguageContext";
import { bookUrl, languageUrl, rate } from "@/data/lodging";
import { JsonLd } from "./SiteMetaManager";

const questions = {
  sv: [
    ["Vad kostar en natt och vad ingår?", `Ett tält kostar från ${rate()} kr per natt för en vuxen. För två vuxna börjar priset på 1 295 kr. Välj datum för att se priset för just din natt. Sänglinne, handdukar, värme, el, minikyl, kaffe, te och slutstädning ingår.`],
    ["Var ligger tälten?", "Vid Oscars sluss i Berg, några minuters promenad från den stora slusstrappan och ungefär 15 minuter med bil från Linköping."],
    ["Finns dusch och toalett i tältet?", "Tälten har inte egen dusch eller toalett. Ni använder det gemensamma servicehuset omkring 150 meter från tälten. Ta gärna med skor som fungerar på fuktigt gräs."],
    ["Vilket tält passar vårt sällskap?", "Sjöbrisretreatet och Naturkärnan rymmer högst fyra gäster vardera, med en dubbelsäng och en mindre bäddsoffa för två. Lugnets yta har en dubbelsäng och rymmer högst två gäster. Ange hela sällskapet när ni söker datum för att se vilka tält som passar."],
    ["Hur bokar vi frukost?", "Vi erbjuder inte frukost under 2027. Ni kan ta med egen frukost och förvara den i tältets minikyl."],
    ["När är incheckning och utcheckning?", "Incheckning från klockan 15 och utcheckning senast klockan 11. En eventuell sen utcheckning behöver avtalas med värden."],
    ["Var parkerar vi?", "Använd den skyltade besöksparkeringen vid Bergs slussar och följ avgiften på plats. Därifrån går ni till fots fram till tältet."],
    ["Kan vi ta med hund?", "Hör av er före bokningen så att vi kan kontrollera lämpligt tält och tillgänglighet för era datum."],
    ["När är säsongen?", "Säsongsöppningen kan variera. Kalendern visar tillgängliga nätter för det tält och det antal gäster ni väljer."],
  ],
  en: [
    ["What does a night cost?", `Rates start at SEK ${rate("en")} per night for one adult. Two adults can stay from SEK 1,295. Select your dates for the actual nightly price. Linen, towels, heating, electricity, a small fridge and cleaning are included.`],
    ["Where are the tents?", "At Oscars Lock in Berg, a short walk from the flight of locks and about 15 minutes by car from Linköping."],
    ["Does the tent have its own bathroom?", "The tents do not have private showers or toilets. Guests use the shared service building about 150 metres from the tents."],
    ["Which tent suits our party?", "Sjöbrisretreatet and Naturkärnan each sleep up to four guests, with a double bed and a small sofa bed for two. Lugnets yta has a double bed and sleeps up to two guests. Enter everyone in your party when checking dates to see suitable tents."],
    ["Can we order breakfast?", "Breakfast is not available in 2027. You can bring your own and keep it in the tent’s mini fridge."],
    ["When can we check in and out?", "Check-in starts at 3 pm. Please check out by 11 am unless you have arranged a later time with your host."],
    ["Can we bring a dog?", "Contact us before booking so we can check which tent is available for your stay."],
  ],
  de: [
    ["Was kostet eine Nacht?", `Ab ${rate("de")} SEK pro Nacht für einen Erwachsenen. Für zwei Erwachsene beginnen die Preise bei 1.295 SEK. Den Preis für Ihre Nacht sehen Sie im Kalender. Bettwäsche, Handtücher, Heizung, Strom und Endreinigung sind inbegriffen.`],
    ["Wo liegen die Zelte?", "An der Oscar-Schleuse in Berg, wenige Gehminuten von der Schleusentreppe und etwa 15 Autominuten von Linköping entfernt."],
    ["Hat das Zelt ein eigenes Bad?", "Die Zelte haben keine eigene Dusche oder Toilette. Sie nutzen das gemeinsame Servicehaus, rund 150 Meter von den Zelten entfernt."],
    ["Welches Zelt passt zu unserer Gruppe?", "Sjöbrisretreatet und Naturkärnan bieten jeweils Platz für höchstens vier Gäste, mit einem Doppelbett und einem kleinen Schlafsofa für zwei. Lugnets yta hat ein Doppelbett und bietet Platz für höchstens zwei Gäste. Geben Sie bei der Datumssuche alle Gäste an, um passende Zelte zu sehen."],
    ["Gibt es Frühstück?", "2027 bieten wir kein Frühstück an. Sie können Ihr eigenes Frühstück mitbringen und im Minikühlschrank aufbewahren."],
    ["Wann sind Anreise und Abreise?", "Die Anreise ist ab 15 Uhr möglich. Die reguläre Abreise erfolgt bis 11 Uhr."],
    ["Kann mein Hund mitkommen?", "Fragen Sie bitte vor der Buchung nach, welches Zelt für Ihren Aufenthalt mit Hund verfügbar ist."],
  ],
};
export default function FAQSection() {
  const lang = useLang();
  const faqs = questions[lang];
  return <section id="faq" className="py-20 bg-secondary"><div className="container max-w-3xl">
    <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([name, text]) =>
      ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }} />
    <h2 className="mb-8 font-serif text-3xl md:text-5xl">{t(lang, "Vanliga frågor", "Frequently asked questions", "Häufige Fragen")}</h2>
    {faqs.map(([q,a]) => <details key={q} className="border-b border-border py-4">
      <summary className="cursor-pointer text-lg font-semibold">{q}</summary><p className="mt-3 text-muted-foreground">{a}</p>
    </details>)}
    <p className="mt-8 text-sm leading-7">
      <a href={bookUrl(lang)} className="underline underline-offset-4">{t(lang, "Se lediga tält och totalpris", "See available tents and total prices", "Freie Zelte und Gesamtpreise ansehen")}</a>
      {" · "}
      <a href={languageUrl("/bokningsvillkor", lang)} className="underline underline-offset-4">{t(lang, "Läs bokningsvillkoren", "Read the booking terms", "Buchungsbedingungen lesen")}</a>
      {" · "}
      <a href={languageUrl("/kontakt", lang)} className="underline underline-offset-4">{t(lang, "Fråga oss före bokning", "Ask us before booking", "Fragen vor der Buchung")}</a>
    </p>
  </div></section>;
}
