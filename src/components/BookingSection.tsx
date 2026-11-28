import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageContext";
import { Calendar, ChevronDown } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { bookingConfig } from "@/lib/booking-provider";
import BookingWidget from "./BookingWidget";
import VisitorCentreNotice from "./VisitorCentreNotice";

const COPY = {
  sv: {
    eyebrow: "Bokning",
    title: "Boka ditt tält",
    lead: "Tält 1 och 2 har plats för upp till fyra gäster vardera; tält 3 har plats för två. Med bara tre tält går helgerna åt först – boka i god tid.",
    terms: "Se alla bokningsvillkor →",
    showCalendar: "Visa tillgänglighet",
    hideCalendar: "Dölj tillgänglighet",
    manage: "Hantera din bokning",
    manageSirvoy: "Ändra, avboka eller se detaljer för en befintlig bokning",
    manageOther: "Hitta dina bokningsuppgifter och kontakta oss",
  },
  en: {
    eyebrow: "Booking",
    title: "Book your tent",
    lead: "Tents 1 and 2 sleep up to four guests each; tent 3 sleeps two. With only three tents, weekends go first – book early.",
    terms: "See full booking terms →",
    showCalendar: "Show availability",
    hideCalendar: "Hide availability",
    manage: "Manage your booking",
    manageSirvoy: "Change, cancel or view details of an existing booking",
    manageOther: "Find your booking details and contact us",
  },
  de: {
    eyebrow: "Buchung",
    title: "Zelt buchen",
    lead: "Zelt 1 und 2 bieten Platz für bis zu vier Gäste, Zelt 3 für zwei. Mit nur drei Zelten sind Wochenenden schnell weg – frühzeitig buchen.",
    terms: "Alle Buchungsbedingungen →",
    showCalendar: "Verfügbarkeit anzeigen",
    hideCalendar: "Verfügbarkeit ausblenden",
    manage: "Buchung verwalten",
    manageSirvoy: "Bestehende Buchung ändern, stornieren oder ansehen",
    manageOther: "Buchungsdetails finden und Kontakt aufnehmen",
  },
};

const BookingSection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const usesSirvoy = bookingConfig.provider === "sirvoy";
  const availabilityRef = useRef<HTMLDivElement>(null);
  const [showAvailability, setShowAvailability] = useState(false);

  // Sirvoys kalender laddas först när besökaren själv väljer det (se integritetspolicyn).
  useEffect(() => {
    if (usesSirvoy && showAvailability && availabilityRef.current && !availabilityRef.current.querySelector("script")) {
      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("data-form-id", "9482eece181add59");
      script.setAttribute("data-widget", "calendar");
      script.src = "https://secured.sirvoy.com/widget/sirvoy.js";
      availabilityRef.current.appendChild(script);
    }
  }, [showAvailability, usesSirvoy]);

  return (
    <section id="boka" className="py-20 md:py-28 bg-primary scroll-mt-16">
      <div className="container max-w-3xl">
        <div className="text-center mb-10">
          <p className="text-primary-foreground/60 font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">{c.eyebrow}</p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">{c.title}</h2>
          <p className="text-primary-foreground/75 text-lg max-w-xl mx-auto">{c.lead}</p>
        </div>

        <div className="bg-card rounded-2xl p-4 md:p-8 shadow-2xl min-h-[300px]">
          <BookingWidget />
        </div>

        <p className="text-center text-primary-foreground/70 text-sm mt-4">
          <a href="/bokningsvillkor" className="text-accent font-medium underline underline-offset-4 hover:no-underline">
            {c.terms}
          </a>
        </p>

        {usesSirvoy && (
          <div className="text-center mt-6">
            <button
              type="button"
              onClick={() => {
                setShowAvailability((visible) => {
                  const next = !visible;
                  if (next) trackEvent("Booking Search", { product_category: "booking", language: lang, source: "availability_calendar" });
                  return next;
                });
              }}
              className="inline-flex items-center gap-2 text-primary-foreground/90 hover:text-primary-foreground underline-offset-4 hover:underline font-medium"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {showAvailability ? c.hideCalendar : c.showCalendar}
              <ChevronDown className={`h-4 w-4 transition-transform ${showAvailability ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          </div>
        )}

        {usesSirvoy && showAvailability && (
          <div className="mt-6">
            <div ref={availabilityRef} className="bg-card rounded-2xl p-6 md:p-8 shadow-2xl min-h-[300px]" />
          </div>
        )}

        <div className="mt-8">
          <VisitorCentreNotice tone="dark" />
        </div>

        <div className="text-center mt-10">
          <a
            href="#hantera-bokning"
            className="inline-block border-2 border-primary-foreground/40 text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary-foreground/10 transition-colors"
          >
            {c.manage}
          </a>
          <p className="text-primary-foreground/50 text-sm mt-3">{usesSirvoy ? c.manageSirvoy : c.manageOther}</p>
        </div>
      </div>
    </section>
  );
};

export default BookingSection;
