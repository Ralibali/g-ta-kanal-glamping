import { useLang } from "@/i18n/LanguageContext";
import { BOOKING_CONTACT } from "@/lib/booking-provider";

const ManageBookingSection = () => {
  const lang = useLang();

  return (
    <section id="hantera-bokning" className="py-20 md:py-28 bg-background">
      <div className="container max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">
            {lang === "en" ? "Existing booking" : "Befintlig bokning"}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {lang === "en" ? "Manage your booking" : "Hantera din bokning"}
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            {lang === "en"
              ? "Open the guest link in your booking confirmation to see your stay and receipt. You can also cancel there under the cancellation terms. Contact us to change a booking or if you cannot find your confirmation."
              : "Öppna gästlänken i din bokningsbekräftelse för att se din vistelse och ditt kvitto. Där kan du också avboka själv enligt avbokningsvillkoren. Kontakta oss om du vill ändra bokningen eller saknar din bekräftelse."}
          </p>
        </div>
        <p className="text-center"><a href={`mailto:${BOOKING_CONTACT}`} className="underline">{BOOKING_CONTACT}</a></p>
      </div>
    </section>
  );
};

export default ManageBookingSection;
