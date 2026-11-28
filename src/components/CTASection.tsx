import ctaImg from "@/assets/glamping-person-deck.webp";
import ScrollReveal from "./ScrollReveal";
import { useLang } from "@/i18n/LanguageContext";
import { bookingPath } from "@/config/business";

const COPY = {
  sv: {
    eyebrow: "Begränsat antal platser",
    title: "Sov vid kanalen",
    titleSub: "– boka ditt tält idag",
    text: "Tre tält, en kort svensk sommar och en av Östergötlands vackraste platser. Välj dina datum medan det finns plats.",
    cta: "Se lediga datum →",
  },
  en: {
    eyebrow: "Limited availability",
    title: "Sleep by the canal",
    titleSub: "– book your tent today",
    text: "Three tents, a short Swedish summer and one of Östergötland's most beautiful spots. Pick your dates while there's still room.",
    cta: "See available dates →",
  },
  de: {
    eyebrow: "Begrenzte Verfügbarkeit",
    title: "Schlafen am Kanal",
    titleSub: "– jetzt Zelt buchen",
    text: "Drei Zelte, ein kurzer schwedischer Sommer und einer der schönsten Orte Östergötlands. Sichern Sie sich Ihre Termine, solange noch Platz ist.",
    cta: "Freie Termine ansehen →",
  },
};

const CTASection = () => {
  const lang = useLang();
  const c = COPY[lang];

  return (
    <section className="relative py-28 md:py-36 overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center md:bg-fixed" style={{ backgroundImage: `url(${ctaImg})` }} />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/65 to-foreground/30" />
      <div className="relative z-10 container max-w-2xl">
        <ScrollReveal>
          <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-4 font-semibold">{c.eyebrow}</p>
          <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
            {c.title}
            <span className="block italic font-normal">{c.titleSub}</span>
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-10 leading-relaxed">{c.text}</p>
          <a
            href={bookingPath(lang)}
            data-track="cta_section_book"
            className="inline-block bg-accent text-accent-foreground px-10 md:px-12 py-4 rounded-full text-lg font-semibold hover:scale-105 transition-transform shadow-xl"
          >
            {c.cta}
          </a>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default CTASection;
