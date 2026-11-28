import { Check, Users } from "lucide-react";
import tentImgCozy from "@/assets/glamping-interior-cozy.webp";
import tentImgWide from "@/assets/glamping-interior-wide.webp";
import tentImgBeds from "@/assets/glamping-interior-beds.webp";
import { useLang } from "@/i18n/LanguageContext";
import { TENTS, tentFeatures } from "@/data/tents";
import { bookingPath, fromPriceLabel } from "@/config/business";
import ScrollReveal from "./ScrollReveal";

const IMAGES: Record<number, { src: string; width: number; height: number }> = {
  1: { src: tentImgCozy, width: 1080, height: 1080 },
  2: { src: tentImgWide, width: 675, height: 1200 },
  3: { src: tentImgBeds, width: 900, height: 1200 },
};

const COPY = {
  sv: {
    title: "Välj ditt glampingtält vid Göta kanal",
    lead: `Tre tält – två för familjer och vänner, ett för två. ${fromPriceLabel("sv")}.`,
    cta: "Se lediga datum",
    guests: (n: number) => `Max ${n} gäster`,
    alt: (name: string) => `${name} – glampingtält vid Bergs Slussar`,
    note: "Barn upp till 12 år har rabatterat pris. Alla tält har tillgång till servicehus med dusch och toalett cirka 150 meter bort.",
  },
  en: {
    title: "Choose your glamping tent",
    lead: `Three tents – two for families and friends, one for two. ${fromPriceLabel("en")}.`,
    cta: "See available dates",
    guests: (n: number) => `Max ${n} guests`,
    alt: (name: string) => `${name} – glamping tent at Bergs Slussar`,
    note: "Children up to 12 get a reduced price. All tents share a service house with shower and toilet about 150 metres away.",
  },
  de: {
    title: "Wählen Sie Ihr Glamping-Zelt",
    lead: `Drei Zelte – zwei für Familien und Freunde, eines für zwei. ${fromPriceLabel("de")}.`,
    cta: "Freie Termine ansehen",
    guests: (n: number) => `Max. ${n} Gäste`,
    alt: (name: string) => `${name} – Glamping-Zelt an den Bergs Slussar`,
    note: "Kinder bis 12 Jahre zahlen einen ermäßigten Preis. Alle Zelte nutzen ein Servicehaus mit Dusche und WC in etwa 150 Metern Entfernung.",
  },
};

const TentsSection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const href = bookingPath(lang);

  return (
    <section id="talten" className="py-24 md:py-32 bg-background scroll-mt-20">
      <div className="container">
        <ScrollReveal className="text-center mb-14 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{c.title}</h2>
          <p className="text-muted-foreground text-lg">{c.lead}</p>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {TENTS.map((tent, index) => {
            const image = IMAGES[tent.id];
            const name = tent.name[lang];
            return (
              <ScrollReveal key={tent.id} delay={index * 120}>
                <article className="group h-full bg-card rounded-3xl overflow-hidden border border-border/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 flex flex-col">
                  <div className="overflow-hidden aspect-[4/3] relative">
                    <img
                      src={image.src}
                      alt={c.alt(name)}
                      width={image.width}
                      height={image.height}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-white/95 text-foreground px-3 py-1.5 rounded-full text-xs font-bold shadow">
                      <Users size={14} aria-hidden="true" /> {c.guests(tent.maxGuests)}
                    </span>
                  </div>
                  <div className="p-7 flex flex-col flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent mb-1">
                      {lang === "de" ? "Zelt" : lang === "en" ? "Tent" : "Tält"} {tent.id}
                    </p>
                    <h3 className="text-xl font-bold text-foreground font-serif mb-2">{name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">{tent.summary[lang]}</p>
                    <ul className="space-y-2 mb-6 flex-1">
                      {tentFeatures(tent, lang).map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Check className="text-primary shrink-0" size={16} aria-hidden="true" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={href}
                      data-track={`tent_${tent.id}_book`}
                      className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3.5 rounded-full text-sm font-bold w-full text-center shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {c.cta}
                    </a>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8 max-w-2xl mx-auto">{c.note}</p>
      </div>
    </section>
  );
};

export default TentsSection;
