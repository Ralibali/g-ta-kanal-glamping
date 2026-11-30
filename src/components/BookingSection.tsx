import { useLang, t } from "@/i18n/LanguageContext";
import BookingWidget from "./BookingWidget";

const BookingSection = () => {
  const lang = useLang();

  return (
    <section id="boka" className="py-20 md:py-28 bg-primary">
      <div className="container max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-primary-foreground/60 font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">
            {t(lang, "Bokning", "Booking", "Buchung")}
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
            {t(lang, "Boka ditt tält", "Book your tent", "Zelt buchen")}
          </h2>
          <p className="text-primary-foreground/70 text-lg max-w-lg mx-auto">
            {t(lang, "Välj datum och antal gäster nedan. Tält 1 och 2 har plats för upp till fyra gäster vardera; tält 3 har plats för högst två.", "Select dates and number of guests below. Tents 1 and 2 accommodate up to four guests each; tent 3 accommodates up to two.", "Reisedaten und Anzahl der Gäste auswählen. Zelt eins und zwei bieten je vier Schlafplätze, Zelt drei bietet zwei.")}
          </p>
        </div>

        <BookingWidget />

        <p className="text-center text-primary-foreground/70 text-sm mt-4">
          {t(lang, "Läs om ändring, avbokning och tider för din vistelse.", "Check the terms for changes, cancellations and arrival times.", "Hier finden Sie die Bedingungen für Änderungen, Stornierungen und Anreise.")}{" "}
          <a href="/bokningsvillkor" className="underline">{t(lang, "Bokningsvillkor", "Booking terms", "Buchungsbedingungen")}</a>

        </p>

        <div className="text-center mt-10">
          <a href="#hantera-bokning" className="inline-block border-2 border-primary-foreground/40 text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary-foreground/10 transition-colors">
            {t(lang, "Hantera din bokning", "Manage your booking", "Buchung verwalten")}
          </a>
          <p className="text-primary-foreground/40 text-sm mt-3">
            {t(lang, "Hitta dina bokningsuppgifter och kontakta oss", "Find your booking details and contact us", "Buchungsdetails finden und Kontakt aufnehmen")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default BookingSection;
