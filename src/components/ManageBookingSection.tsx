import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageContext";
import { BOOKING_CONTACT, bookingConfig } from "@/lib/booking-provider";

const COPY = {
  sv: {
    eyebrow: "Befintlig bokning",
    title: "Hantera din bokning",
    sirvoy: "Här kan du se, ändra eller avboka din befintliga bokning.",
    other: "Öppna gästlänken i din bokningsbekräftelse för att se din vistelse. Kontakta oss om du vill ändra eller avboka, eller om du saknar din bekräftelse.",
    open: "Öppna bokningshanteringen",
    privacy: "Hanteringen sköts av Sirvoy – din webbläsare ansluter dit när du öppnar den.",
  },
  en: {
    eyebrow: "Existing booking",
    title: "Manage your booking",
    sirvoy: "View, change or cancel your existing booking here.",
    other: "Use the guest link in your booking confirmation to view your stay. Contact us to change or cancel a booking, or if you cannot find your confirmation.",
    open: "Open booking management",
    privacy: "Booking management is provided by Sirvoy – your browser connects to Sirvoy when you open it.",
  },
  de: {
    eyebrow: "Bestehende Buchung",
    title: "Buchung verwalten",
    sirvoy: "Hier können Sie Ihre bestehende Buchung ansehen, ändern oder stornieren.",
    other: "Öffnen Sie den Gästelink in Ihrer Buchungsbestätigung. Kontaktieren Sie uns, um eine Buchung zu ändern oder zu stornieren.",
    open: "Buchungsverwaltung öffnen",
    privacy: "Die Verwaltung erfolgt über Sirvoy – Ihr Browser verbindet sich beim Öffnen mit Sirvoy.",
  },
};

const ManageBookingSection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const usesSirvoy = bookingConfig.provider === "sirvoy";
  const widgetRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  // Laddas först när gästen själv öppnar hanteringen (integritetspolicyn lovar detta).
  useEffect(() => {
    if (usesSirvoy && enabled && widgetRef.current && !widgetRef.current.querySelector("script")) {
      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("data-form-id", "9482eece181add59");
      script.setAttribute("data-widget", "review");
      script.src = "https://secured.sirvoy.com/widget/sirvoy.js";
      widgetRef.current.appendChild(script);
    }
  }, [usesSirvoy, enabled]);

  return (
    <section id="hantera-bokning" className="py-20 md:py-28 bg-background scroll-mt-16">
      <div className="container max-w-3xl">
        <div className="text-center mb-10">
          <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">{c.eyebrow}</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">{c.title}</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">{usesSirvoy ? c.sirvoy : c.other}</p>
        </div>
        {usesSirvoy ? (
          enabled ? (
            <div ref={widgetRef} className="bg-card rounded-2xl p-6 md:p-8 shadow-lg border border-border/50 min-h-[200px]" />
          ) : (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setEnabled(true)}
                className="rounded-full border-2 border-primary text-primary px-7 py-3 font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {c.open}
              </button>
              <p className="text-xs text-muted-foreground mt-3">{c.privacy}</p>
            </div>
          )
        ) : (
          <p className="text-center">
            <a href={`mailto:${BOOKING_CONTACT}`} className="underline">
              {BOOKING_CONTACT}
            </a>
          </p>
        )}
      </div>
    </section>
  );
};

export default ManageBookingSection;
