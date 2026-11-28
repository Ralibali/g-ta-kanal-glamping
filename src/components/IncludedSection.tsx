import { Check, Coffee, Sunrise, Clock } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS } from "@/config/business";
import ScrollReveal from "./ScrollReveal";

const late = BUSINESS.lateCheckout;

const COPY = {
  sv: {
    title: "Det här ingår alltid",
    items: [
      "Bäddade sängar, sänglinne & handdukar",
      "Värme, el och laddning i tältet",
      "Minikylskåp och fläkt",
      "Kaffe, te & en flaska vatten",
      "Städning vid utcheckning",
      "Servicehus med toalett, dusch och skötrum (~150 m)",
    ],
    addonsTitle: "Gör vistelsen ännu bättre",
    addons: [
      {
        icon: Coffee,
        title: "Frukost till tältet",
        text: "Från Boställets Vedugnsbageri: fröbulle med smör, ost, sallad och skinka, hårdkokt ägg, yoghurt med hemlagad müsli och säsongens frukt, hembakad småkaka och juice. Levereras runt 08:30.",
      },
      {
        icon: Sunrise,
        title: `Tidig incheckning – ${BUSINESS.earlyCheckinPriceSek} kr`,
        text: "Kom tidigare och börja vistelsen direkt. I mån av plats.",
      },
      {
        icon: Clock,
        title: `Sen utcheckning till ${late.until} – ${late.priceSek} kr`,
        text: "En lugn förmiddag vid kanalen utan stress. I mån av plats.",
      },
    ],
    addonsNote: "Tillvalen läggs till i bokningen eller via din personliga gästsida inför ankomst.",
  },
  en: {
    title: "Always included",
    items: [
      "Made-up beds, bed linen & towels",
      "Heating, electricity and charging in the tent",
      "Mini fridge and fan",
      "Coffee, tea & a bottle of water",
      "Cleaning at check-out",
      "Service house with toilet, shower and baby changing (~150 m)",
    ],
    addonsTitle: "Make your stay even better",
    addons: [
      {
        icon: Coffee,
        title: "Breakfast to your tent",
        text: "From Boställets Vedugnsbageri: seeded roll with butter, cheese, lettuce and ham, boiled egg, yoghurt with homemade granola and seasonal fruit, a homemade cookie and juice. Delivered around 8:30.",
      },
      {
        icon: Sunrise,
        title: `Early check-in – ${BUSINESS.earlyCheckinPriceSek} SEK`,
        text: "Arrive earlier and start your stay right away. Subject to availability.",
      },
      {
        icon: Clock,
        title: `Late check-out until ${late.until} – ${late.priceSek} SEK`,
        text: "A slow morning by the canal. Subject to availability.",
      },
    ],
    addonsNote: "Add extras when booking or via your personal guest page before arrival.",
  },
  de: {
    title: "Immer inklusive",
    items: [
      "Bezogene Betten, Bettwäsche & Handtücher",
      "Heizung, Strom und Lademöglichkeit im Zelt",
      "Minikühlschrank und Ventilator",
      "Kaffee, Tee & eine Flasche Wasser",
      "Endreinigung",
      "Servicehaus mit WC, Dusche und Wickelraum (~150 m)",
    ],
    addonsTitle: "Extras für Ihren Aufenthalt",
    addons: [
      {
        icon: Coffee,
        title: "Frühstück ans Zelt",
        text: "Von Boställets Vedugnsbageri: Körnerbrötchen mit Butter, Käse, Salat und Schinken, gekochtes Ei, Joghurt mit hausgemachtem Müsli und Obst der Saison, ein hausgemachter Keks und Saft. Lieferung gegen 8:30 Uhr.",
      },
      {
        icon: Sunrise,
        title: `Früher Check-in – ${BUSINESS.earlyCheckinPriceSek} SEK`,
        text: "Früher anreisen und den Aufenthalt direkt beginnen. Nach Verfügbarkeit.",
      },
      {
        icon: Clock,
        title: `Später Check-out bis ${late.until} Uhr – ${late.priceSek} SEK`,
        text: "Ein entspannter Vormittag am Kanal. Nach Verfügbarkeit.",
      },
    ],
    addonsNote: "Extras bei der Buchung oder vor der Anreise über Ihre persönliche Gästeseite hinzufügen.",
  },
};

const IncludedSection = () => {
  const lang = useLang();
  const c = COPY[lang];

  return (
    <section className="py-20 md:py-28 bg-sand">
      <div className="container max-w-5xl">
        <ScrollReveal className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">{c.title}</h2>
        </ScrollReveal>

        <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-4 mb-16 max-w-4xl mx-auto">
          {c.items.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <Check className="text-primary shrink-0 mt-0.5" size={20} aria-hidden="true" />
              <span className="text-foreground font-medium">{item}</span>
            </li>
          ))}
        </ul>

        <ScrollReveal>
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-foreground text-center mb-8">{c.addonsTitle}</h3>
          <div className="grid md:grid-cols-3 gap-5">
            {c.addons.map((addon) => (
              <div key={addon.title} className="bg-card rounded-2xl border border-border/60 p-6">
                <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center mb-4">
                  <addon.icon className="text-accent" size={22} aria-hidden="true" />
                </div>
                <h4 className="font-serif text-lg font-bold text-foreground mb-2">{addon.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{addon.text}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground mt-6">{c.addonsNote}</p>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default IncludedSection;
