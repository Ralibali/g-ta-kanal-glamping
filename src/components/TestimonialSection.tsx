import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS, ratingLabel } from "@/config/business";
import ScrollReveal from "./ScrollReveal";
import StarRow from "./StarRow";

/**
 * VERIFIERA: citaten ska vara ordagranna omdömen från riktiga gäster (marknadsföringslagen).
 * Byt gärna till aktuella Google-omdömen med förnamn och månad, t.ex. { text, name: "Anna", date: "juli 2026" }.
 */
type Review = { text: string; name?: string; date?: string };

const REVIEWS: Record<"sv" | "en" | "de", Review[]> = {
  sv: [
    { text: "Så mysigt, hjälpsam och trevlig personal, vacker utsikt. Bra läge nära Linköping." },
    { text: "En perfekt helgtripp. Tältet var varmt och ombonat, och solnedgången över kanalen var magisk." },
    { text: "Bästa kombinationen av natur och komfort. Vi kommer tillbaka nästa sommar!" },
  ],
  en: [
    { text: "So cosy, helpful and friendly staff, beautiful view. Great location near Linköping." },
    { text: "A perfect weekend trip. The tent was warm and cosy, and the sunset over the canal was magical." },
    { text: "The best combination of nature and comfort. We're coming back next summer!" },
  ],
  de: [
    { text: "So gemütlich, hilfsbereites und freundliches Personal, schöne Aussicht. Gute Lage bei Linköping." },
    { text: "Ein perfekter Wochenendausflug. Das Zelt war warm und gemütlich, und der Sonnenuntergang über dem Kanal war magisch." },
    { text: "Die beste Kombination aus Natur und Komfort. Wir kommen nächsten Sommer wieder!" },
  ],
};

const COPY = {
  sv: { title: "Vad gästerna säger", source: "Google-omdöme", all: "Läs alla omdömen på Google", translated: "" },
  en: { title: "What guests say", source: "Google review", all: "Read all reviews on Google", translated: "Translated from Swedish." },
  de: { title: "Was unsere Gäste sagen", source: "Google-Bewertung", all: "Alle Bewertungen bei Google lesen", translated: "Aus dem Schwedischen übersetzt." },
};

const TestimonialSection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const reviews = REVIEWS[lang];

  return (
    <section className="py-24 md:py-32 bg-forest-dark">
      <div className="container">
        <ScrollReveal className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">{c.title}</h2>
          <a
            href={BUSINESS.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm underline-offset-4 hover:underline"
          >
            <StarRow className="w-5 h-5 text-accent" />
            <span>{ratingLabel(lang)}</span>
          </a>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <ScrollReveal key={index} delay={index * 150}>
              <figure className="h-full bg-white rounded-2xl p-6 md:p-8 flex flex-col">
                <StarRow className="w-4 h-4 text-accent" />
                <blockquote className="text-foreground font-medium leading-relaxed my-4 italic flex-1">
                  "{review.text}"
                </blockquote>
                <figcaption className="text-muted-foreground text-sm">
                  — {[review.name, c.source, review.date].filter(Boolean).join(" · ")}
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </div>

        <div className="text-center mt-10">
          <a
            href={BUSINESS.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block border-2 border-white/30 text-white px-7 py-3 rounded-full text-sm font-semibold hover:bg-white/10 transition-colors"
          >
            {c.all}
          </a>
          {c.translated && <p className="text-white/40 text-xs mt-3">{c.translated}</p>}
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection;
