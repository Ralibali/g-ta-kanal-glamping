import { useLang } from "@/i18n/LanguageContext";
import BookingWidget from "./BookingWidget";

const BookingSection = () => {
  const lang = useLang();

  return (
    <section id="boka" className="py-20 md:py-28 bg-primary">
      <div className="container max-w-3xl">
        <div className="text-center mb-12">
          <p className="text-primary-foreground/60 font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">
            {lang === "en" ? "Booking" : "Bokning"}
          </p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
            {lang === "en" ? "Book your tent" : "Boka ditt tält"}
          </h2>
          <p className="text-primary-foreground/70 text-lg max-w-lg mx-auto">
            {lang === "en"
              ? "Select dates and number of guests below. Tents 1 and 2 accommodate up to four guests each; tent 3 accommodates up to two."
              : "Välj datum och antal gäster nedan. Tält 1 och 2 har plats för upp till fyra gäster vardera; tält 3 har plats för högst två."}
          </p>
        </div>

        <BookingWidget />

        <p className="text-center text-primary-foreground/70 text-sm mt-4">
          {lang === "en" ? (
            <>Free cancellation up to 5 days before arrival. <a href="/bokningsvillkor" className="text-accent font-medium underline underline-offset-4 hover:no-underline">See full booking terms →</a></>
          ) : (
            <>Kostnadsfri avbokning upp till fem dagar före ankomst. <a href="/bokningsvillkor" className="text-accent font-medium underline underline-offset-4 hover:no-underline">Se alla bokningsvillkor →</a></>
          )}
        </p>

        <div className="text-center mt-10">
          <a href="#hantera-bokning" className="inline-block border-2 border-primary-foreground/40 text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary-foreground/10 transition-colors">
            {lang === "en" ? "Manage your booking" : "Hantera din bokning"}
          </a>
          <p className="text-primary-foreground/40 text-sm mt-3">
            {lang === "en" ? "Find your booking details and contact us" : "Hitta dina bokningsuppgifter och kontakta oss"}
          </p>
        </div>
      </div>
    </section>
  );
};

export default BookingSection;
