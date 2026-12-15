import SeasonPrices from "@/components/SeasonPrices";
import TermsContact from "@/components/TermsContact";
import { nightlyPrices } from "@/data/season";
import { Link } from "react-router-dom";
import { LanguageProvider } from "@/i18n/LanguageContext";
import ChatWidget from "@/components/ChatWidget";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHead, { JsonLd } from "@/components/SiteMetaManager";
import { mapUrl, bookUrl, siteOrigin, lodgingSchema, contactDetails, contactAddress } from "@/data/lodging";

type Topic = "kontakt" | "glamping-linkoping" | "bokningsvillkor" | "integritet";
type Article = { title: string; sections: [string, string][] };

const articles: Record<"en" | "de", Record<Topic, Article>> = {
  en: {
    kontakt: { title: "Contact Bergs Slussar Glamping", sections: [
      ["Before booking", "Tell us your dates and how many adults and children will be staying. We can help with beds, pets, arrival times and questions about getting to the tents."],
      ["For an existing booking", "Have your arrival date and booking reference ready. Your confirmation email lists the tent and the extras you ordered. Keep the personal guest link within your travelling party."],
    ] },
    "glamping-linkoping": { title: "Glamping near Linköping", sections: [
      ["Getting to Berg", "Our three tents stand beside Oscars Lock on the Göta Canal, about 15 minutes by car from Linköping. Follow the signs to Bergs slussar, park in the marked visitor parking area and walk the last stretch to the tents. The map below takes you to Oscars Slussar 2."],
      ["Which tent fits our group?", "Sjöbrisretreatet and Naturkärnan each sleep up to four, with a double bed and a small sofa bed for two. Lugnets yta has a double bed for up to two. Showers and toilets are in the shared service building, about 150 metres from the tents."],
      ["Price and availability", `${nightlyPrices("en")} These prices apply throughout the 2027 season. Enter your dates and the number of guests in the booking calendar to see the available tents and the total for your stay. Bed linen, towels and final cleaning are included. Bring your own breakfast for the 2027 season. Each tent has a mini fridge.`],
      ["By bus or bicycle", "For buses from Linköping resecentrum, look up Bergs slussar in Östgötatrafiken’s journey planner for your travel date. If you cycle, bring a lock and take the towpath for a walk along the canal once you arrive."],
    ] },
    bokningsvillkor: { title: "Booking terms", sections: [
      ["Booking and payment", "Aurora Media AB operates Bergs Slussar Glamping. Its name may appear on your receipt. Prices are in Swedish kronor and include VAT. Full payment is due when you book unless stated otherwise. We send confirmation by email."],
      ["Cancellation", "Without protection, you receive a full refund if you cancel more than five days before arrival. Three to five days before arrival, 50% is refunded. Less than three days before arrival, or if you do not arrive, there is no refund. We refund accommodation and other extras for illness or injury with a medical certificate. With cancellation protection, you can cancel for any reason before your booked check-in time and receive a refund for the accommodation and other extras. The cancellation protection fee is never refunded. Cancel on your guest page or email us your booking reference and arrival date."],
      ["Arrival and departure", "Check in digitally using your confirmation link. Standard check-in is from 15:00 and check-out is by 11:00. Early check-in and late check-out at noon are optional extras, subject to availability."],
      ["Your tent", "Bed linen, towels, heating, electricity, a fan, a mini fridge, coffee, tea, a bottle of water and final cleaning are included. The shared building about 150 metres away has toilets, showers, a changing table and a washing-up area. Breakfast is not available in 2027."],
      ["House rules and responsibility", "Please keep noise down, particularly in the evening. No smoking in or near the tents. Pets are welcome in all three tents. Select the pet extra when booking and keep your pet on a lead. Remove rubbish and food on departure and leave the shared kitchen clean. Guests are responsible for damage to the tent and its contents. We accept no responsibility for lost or stolen personal belongings. In the event of force majeure, including natural disasters or government decisions, we offer rebooking or a refund for the accommodation and other extras."],
    ] },
    integritet: { title: "Privacy and cookies", sections: [
      ["Who handles your information", "Aurora Media AB (559272-0220) operates the site. For privacy requests, email hej@goglampingsweden.se. We use your name, email, phone number, optional postal address, dates, tent, orders, payment status, booking reference and messages to answer enquiries and fulfil the booking."],
      ["Booking and communication", "The embedded booking form loads automatically and shares your IP address and browser information with StayBoost. Stripe handles payments. Resend and 46elks deliver emails and text messages. Lovable Cloud/Supabase provides database and login services. Staff portals use work, time and payroll records with role-based access."],
      ["Optional services", "Google Analytics 4 and visitor statistics operate after consent. Events can include page views, device type and standard clicks. Form text, contact details, booking references and private links are excluded. Google may process data outside the EU/EEA. Maps load only on request, sharing your IP and browser information with Google. Fonts are hosted locally."],
      ["Your choices", "Cookie settings let you accept, decline or withdraw consent. The choice is stored locally for up to 365 days. After consent, Google may set pseudonymous _ga cookies for up to two years after last use. Withdrawal stops new events and removes accessible analytics cookies. Necessary storage supports login, language and your choices."],
      ["Retention and rights", "Data is kept to handle enquiries, stays and employment, and as required for accounting, legal obligations or disputes. Contact us about retention, recipients, transfers, access, correction, erasure, restriction, portability, objection or withdrawal of consent. We check identity before disclosing private records. You may complain to Sweden’s privacy authority, IMY. Keep your personal guest link within your party."],
    ] },
  },
  de: {
    kontakt: { title: "Kontakt zu Bergs Slussar Glamping", sections: [
      ["Vor der Buchung", "Nennen Sie Ihre Reisedaten und die Anzahl der Erwachsenen und Kinder. Wir helfen bei Fragen zu Schlafplätzen, Haustieren, Anreise und dem Weg zum Zelt."],
      ["Bei bestehender Buchung", "Halten Sie Anreisedatum und Buchungsnummer bereit. In der Bestätigung stehen Ihr Zelt und Ihre gebuchten Extras. Teilen Sie den persönlichen Gästelink nur mit Ihren Mitreisenden."],
    ] },
    "glamping-linkoping": { title: "Glamping bei Linköping", sections: [
      ["Anfahrt nach Berg", "Die drei Zelte stehen an der Oscar-Schleuse am Göta-Kanal, etwa 15 Autominuten von Linköping entfernt. Folgen Sie den Schildern nach Bergs slussar und nutzen Sie den ausgeschilderten Besucherparkplatz. Gehen Sie das letzte Stück zu Fuß. Die Karte zeigt Oscars Slussar 2."],
      ["Welches Zelt passt zu uns?", "Sjöbrisretreatet und Naturkärnan bieten jeweils Platz für bis zu vier Personen, mit einem Doppelbett und einem kleinen Schlafsofa für zwei. Lugnets yta hat ein Doppelbett für bis zu zwei Personen. Duschen und Toiletten befinden sich im gemeinsamen Sanitärgebäude, etwa 150 Meter von den Zelten entfernt."],
      ["Preis und Verfügbarkeit", `${nightlyPrices("de")} Diese Preise gelten für die gesamte Saison 2027. Wählen Sie im Buchungskalender Ihren Reisezeitraum und die Anzahl der Gäste. Dort sehen Sie die freien Zelte und den Gesamtpreis. Bettwäsche, Handtücher und Endreinigung sind inbegriffen. Bringen Sie in der Saison 2027 Ihr Frühstück selbst mit. Jedes Zelt hat einen Minikühlschrank.`],
      ["Mit Bus oder Fahrrad", "Suchen Sie im Routenplaner von Östgötatrafiken nach Verbindungen von Linköping resecentrum nach Bergs slussar für Ihren Reisetag. Bringen Sie bei einer Radtour ein Schloss mit. Der Treidelpfad lädt zu einem Spaziergang am Kanal ein."],
    ] },
    bokningsvillkor: { title: "Buchungsbedingungen", sections: [
      ["Buchung und Zahlung", "Aurora Media AB betreibt Bergs Slussar Glamping und kann auf der Quittung stehen. Alle Preise sind in schwedischen Kronen inklusive Mehrwertsteuer angegeben. Sofern nicht anders angegeben, zahlen Sie bei der Buchung den Gesamtbetrag. Die Bestätigung erhalten Sie per E-Mail."],
      ["Stornierung", "Ohne Stornoschutz erstatten wir bei Stornierung mehr als fünf Tage vor Anreise den gesamten Betrag. Drei bis fünf Tage vorher erstatten wir 50 %. Bei weniger als drei Tagen oder Nichterscheinen erfolgt keine Erstattung. Bei Krankheit oder Unfall erstatten wir gegen ärztliches Attest die Kosten für die Unterkunft und weitere Extras. Mit Stornoschutz können Sie vor der gebuchten Check-in-Zeit aus jedem Grund stornieren und erhalten die Kosten für die Unterkunft und weitere Extras zurück. Die Gebühr für den Stornoschutz wird nie erstattet. Stornieren Sie über Ihre Gästeseite oder senden Sie uns eine E-Mail mit Buchungsnummer und Anreisedatum."],
      ["Ankunft und Abreise", "Der digitale Check-in erfolgt über den Bestätigungslink. Sie können ab 15 Uhr einchecken und müssen bis 11 Uhr auschecken. Frühe Anreise und späte Abreise um 12 Uhr sind je nach Verfügbarkeit gegen Aufpreis möglich."],
      ["Ausstattung", "Bettwäsche, Handtücher, Strom, Heizung, Ventilator, Minikühlschrank, Kaffee, Tee, eine Flasche Wasser und Endreinigung sind inbegriffen. Im etwa 150 Meter entfernten Servicehaus finden Sie Toiletten, Duschen, Wickeltisch und Spülbereich. 2027 bieten wir kein Frühstück an."],
      ["Hausordnung und Haftung", "Bitte nehmen Sie besonders abends Rücksicht. Rauchen im Zelt und in Zeltnähe ist untersagt. Haustiere sind in allen drei Zelten willkommen. Buchen Sie das Extra für Haustiere dazu und führen Sie Ihr Tier an der Leine. Entfernen Sie bei Abreise Müll und Essensreste und verlassen Sie die Gemeinschaftsküche sauber. Gäste haften für Schäden am Zelt und Inventar. Für verlorene oder gestohlene Gegenstände übernehmen wir keine Haftung. Bei höherer Gewalt wie Naturkatastrophen oder behördlichen Entscheidungen bieten wir eine Umbuchung oder die Erstattung der Kosten für die Unterkunft und weitere Extras an."],
    ] },
    integritet: { title: "Datenschutz und Cookies", sections: [
      ["Verantwortlicher", "Aurora Media AB (559272-0220) betreibt diese Website. Datenschutzanfragen richten Sie an hej@goglampingsweden.se. Zur Beantwortung von Anfragen und Vertragserfüllung verarbeiten wir Name, E-Mail, Telefonnummer, optionale Postanschrift, Buchungsnummer, Reisedaten, Zelt, Bestellungen, Zahlungsstatus und Nachrichten."],
      ["Buchung und Nachrichten", "Das eingebettete Buchungsformular lädt automatisch. Dabei erhält StayBoost Ihre IP-Adresse und Browserinformationen. Stripe verarbeitet Zahlungen, Resend und 46elks versenden E-Mails und SMS. Datenbank und Anmeldung laufen über Lovable Cloud/Supabase. Mitarbeiterportale nutzen Arbeits-, Zeit- und Abrechnungsdaten mit rollenbasiertem Zugriff."],
      ["Optionale Dienste", "Google Analytics 4 und Besucherstatistik werden nach Einwilligung aktiviert. Erfasst werden können Seitenaufrufe, Gerätetyp und standardisierte Klicks. Formulartexte, Kontaktdaten, Buchungsnummern und private Links sind ausgeschlossen. Google kann Daten außerhalb der EU/des EWR verarbeiten. Google Maps lädt erst auf Wunsch und erhält dann IP-Adresse und Browserinformationen. Schriftarten liegen auf unserer Website."],
      ["Ihre Wahl", "Über Cookie-Einstellungen können Sie zustimmen, ablehnen oder widerrufen. Ihre Wahl wird lokal höchstens 365 Tage gespeichert. Nach Zustimmung können pseudonyme _ga-Cookies bis zu zwei Jahre nach der letzten Nutzung bestehen. Beim Widerruf stoppen neue Ereignisse und zugängliche Statistikcookies werden gelöscht. Notwendiger Speicher dient Anmeldung, Sprache und Einstellungen."],
      ["Speicherung und Rechte", "Wir speichern Daten für die Bearbeitung von Anfragen, Buchungen und Beschäftigung sowie für gesetzliche Pflichten, Buchhaltung und Streitfälle. Kontaktieren Sie uns zu Fristen, Empfängern, Übermittlungen, Auskunft, Berichtigung, Löschung, Einschränkung, Übertragbarkeit, Widerspruch und Widerruf. Vor der Herausgabe privater Daten prüfen wir die Identität. Beschwerden können Sie an die schwedische Datenschutzbehörde IMY richten. Teilen Sie den Gästelink nur mit Mitreisenden."],
    ] },
  },
};

export default function GuestInformation({ lang, topic }: { lang: "en" | "de"; topic: Topic }) {
  const { title, sections } = articles[lang][topic];
  return <LanguageProvider value={lang}><PageHead title={title} description={sections[0][1].split(". ")[0] + "."} /><Navbar solid />
    {topic === "kontakt" && <><JsonLd data={lodgingSchema} /><JsonLd data={{
      "@context": "https://schema.org", "@type": "ContactPage",
      "@id": `${siteOrigin}/${lang}/kontakt#webpage`,
      name: title, url: `${siteOrigin}/${lang}/kontakt`, inLanguage: lang,
      mainEntity: { "@id": lodgingSchema["@id"] },
    }} /></>}
    <main id="main-content" tabIndex={-1} className="canal-reading container max-w-3xl space-y-8 pb-16 pt-28">
      <h1 className="font-serif text-4xl font-bold">{title}</h1>
      {topic === "bokningsvillkor" && <SeasonPrices />}
      {sections.map(([heading, body]) => <section key={heading}><h2 className="mb-2 text-xl font-semibold">{heading}</h2><p>{body}</p></section>)}
      {topic === "kontakt" && <><ChatWidget /><button className="min-h-11 underline" onClick={() => window.dispatchEvent(new Event("open-chat"))}>{lang === "en" ? "Message the host" : "Nachricht an den Gastgeber"}</button></>}
      {topic === "bokningsvillkor" ? <TermsContact /> : <address className="flex flex-wrap gap-4 not-italic underline"><a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a><a href={`tel:${contactDetails.telephone}`}>{contactDetails.displayPhone}</a></address>}
      {(topic === "kontakt" || topic === "glamping-linkoping") && <a className="block underline" href={mapUrl}>{contactAddress} · Google Maps</a>}
      <Link to={bookUrl(lang)} className="inline-block rounded-full bg-primary px-6 py-3 text-white">{lang === "en" ? "Check available dates" : "Freie Termine ansehen"}</Link>
    </main><Footer /></LanguageProvider>;
}
