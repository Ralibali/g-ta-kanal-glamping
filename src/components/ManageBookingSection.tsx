import { useLang, t } from "@/i18n/LanguageContext";
import { BOOKING_CONTACT } from "@/lib/booking-provider";

const ManageBookingSection = () => {
  const lang = useLang();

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
            {t(
              lang,
              "Öppna gästlänken i din bokningsbekräftelse för att se din vistelse och ditt kvitto. Där kan du också avboka själv enligt avbokningsvillkoren. Kontakta oss om du vill ändra bokningen eller saknar din bekräftelse.",
              "Open the guest link in your booking confirmation to see your stay and receipt. You can also cancel there under the cancellation terms. Contact us to change a booking or if you cannot find your confirmation.",
              "Öffnen Sie den Gästelink in Ihrer Buchungsbestätigung, um Ihren Aufenthalt und Ihre Quittung zu sehen. Dort können Sie auch gemäß den Stornobedingungen selbst stornieren. Für Änderungen oder wenn Sie Ihre Bestätigung nicht finden, schreiben Sie uns.",
            )}
          </p>
        </div>
        <p className="text-center"><a href={`mailto:${BOOKING_CONTACT}`} className="underline">{BOOKING_CONTACT}</a></p>
      </div>
    </section>
  );
};

export default ManageBookingSection;
