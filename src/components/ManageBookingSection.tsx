import { useEffect, useRef, useState } from "react";
import { useLang, t } from "@/i18n/LanguageContext";
import { BOOKING_CONTACT, bookingConfig } from "@/lib/booking-provider";

const ManageBookingSection = () => {
  const lang = useLang();
  const usesSirvoy = bookingConfig.provider === "sirvoy";
  const [enabled, setEnabled] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (enabled && usesSirvoy && widgetRef.current && !widgetRef.current.querySelector("script")) {
      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("data-form-id", "9482eece181add59");
      script.setAttribute("data-widget", "review");
      script.src = "https://secured.sirvoy.com/widget/sirvoy.js";
      widgetRef.current.appendChild(script);
    }
  }, [enabled, usesSirvoy]);

  return (
    <section id="hantera-bokning" className="py-20 md:py-28 bg-background">
      <div className="container max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">
            {t(lang, "Befintlig bokning", "Existing booking", "Bestehende Buchung")}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t(lang, "Hantera din bokning", "Manage your booking", "Buchung verwalten")}
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            {usesSirvoy ? t(lang, "Här kan du se, ändra eller avboka din befintliga bokning. Ange dina bokningsuppgifter nedan.", "Here you can view, change or cancel your existing booking. Enter your booking details below.", "Geben Sie Ihre Buchungsdaten ein, um Ihre Reservierung anzusehen, zu ändern oder zu stornieren.")
              : t(lang, "Öppna gästlänken i din bokningsbekräftelse för att se din vistelse. Kontakta oss om du vill ändra eller avboka, eller om du saknar din bekräftelse.", "Use the guest link in your booking confirmation to view your stay. Contact us to change or cancel a booking, or if you cannot find your confirmation.", "Öffnen Sie den Gästelink in Ihrer Bestätigung. Bei Änderungen, Stornierungen oder einer fehlenden Bestätigung helfen wir Ihnen per E-Mail.")}
          </p>
        </div>
        {usesSirvoy && !enabled ? <div className="text-center"><button className="rounded border px-5 py-3 font-medium" onClick={() => setEnabled(true)}>{t(lang, "Öppna bokningshantering hos Sirvoy", "Manage booking with Sirvoy", "Buchung bei Sirvoy verwalten")}</button></div>
          : usesSirvoy ? <div ref={widgetRef} className="bg-card rounded-2xl p-6 md:p-8 shadow-lg border border-border/50 min-h-[200px]" />
          : <p className="text-center"><a href={`mailto:${BOOKING_CONTACT}`} className="underline">{BOOKING_CONTACT}</a></p>}
      </div>
    </section>
  );
};

export default ManageBookingSection;
