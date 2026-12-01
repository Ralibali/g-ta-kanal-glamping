import { useLang, t } from "@/i18n/LanguageContext";
import BookingWidget from "./BookingWidget";

const BookingSection = () => {
  const lang = useLang();

  return (
    <section id="boka" className="scroll-mt-20 bg-[#f3f0e8] py-14 text-[#243027] md:py-20">
      <div className="mx-auto w-full max-w-[1180px] px-3 sm:px-6">
        <div className="mb-6 text-left md:mb-8">
          <p className="text-[#566348] font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">
            {t(lang, "Bokning", "Booking", "Buchung")}
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#243027] mb-4">
            {t(lang, "Boka ditt tält", "Book your tent", "Zelt buchen")}
          </h2>
          <p className="text-[#505e51] text-lg max-w-2xl">
            {t(lang, "Välj datum och antal gäster nedan. Tält 1 och 2 har plats för upp till fyra gäster vardera; tält 3 har plats för högst två.", "Select dates and number of guests below. Tents 1 and 2 accommodate up to four guests each; tent 3 accommodates up to two.", "Reisedaten und Anzahl der Gäste auswählen. Zelt eins und zwei bieten je vier Schlafplätze, Zelt drei bietet zwei.")}
          </p>
        </div>

        <BookingWidget />

        <p className="text-center text-[#505e51] text-sm mt-4">
          {t(lang, "Läs om ändring, avbokning och tider för din vistelse.", "Check the terms for changes, cancellations and arrival times.", "Hier finden Sie die Bedingungen für Änderungen, Stornierungen und Anreise.")}{" "}
          <a href={(lang === "sv" ? "" : "/" + lang) + "/bokningsvillkor"} className="underline">{t(lang, "Bokningsvillkor", "Booking terms", "Buchungsbedingungen")}</a>

        </p>

        <div className="text-center mt-10">
          <a href="#hantera-bokning" className="inline-block border-2 border-[#879484] text-[#243027] px-8 py-3 rounded-lg font-semibold hover:bg-white transition-colors">
            {t(lang, "Hantera din bokning", "Manage your booking", "Buchung verwalten")}
          </a>
          <p className="text-[#566348] text-sm mt-3">
            {t(lang, "Hitta dina bokningsuppgifter och kontakta oss", "Find your booking details and contact us", "Buchungsdetails finden und Kontakt aufnehmen")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default BookingSection;
