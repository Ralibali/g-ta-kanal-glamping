import { BedDouble, Zap, MapPin } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import ScrollReveal from "./ScrollReveal";

const USPS = {
  sv: [
    { icon: BedDouble, title: "Bäddat och klart", text: "Riktiga sängar med sänglinne och handdukar – inget att packa." },
    { icon: Zap, title: "Allt ingår i priset", text: "El, värme, kylskåp, kaffe, te och städning." },
    { icon: MapPin, title: "15 min från Linköping", text: "Mitt vid slusstrappan i Berg, Roxen och cykelleden." },
  ],
  en: [
    { icon: BedDouble, title: "Beds made, ready to go", text: "Real beds with linen and towels – nothing to pack." },
    { icon: Zap, title: "Everything included", text: "Electricity, heating, fridge, coffee, tea and cleaning." },
    { icon: MapPin, title: "15 min from Linköping", text: "Right by the Berg lock staircase, Lake Roxen and the canal cycle path." },
  ],
  de: [
    { icon: BedDouble, title: "Betten bezogen", text: "Echte Betten mit Bettwäsche und Handtüchern – nichts mitzubringen." },
    { icon: Zap, title: "Alles inklusive", text: "Strom, Heizung, Kühlschrank, Kaffee, Tee und Endreinigung." },
    { icon: MapPin, title: "15 Min. von Linköping", text: "Direkt an der Schleusentreppe von Berg, am Roxen-See und am Kanalradweg." },
  ],
};

const HEADING = { sv: "Därför väljer gästerna oss", en: "Why guests choose us", de: "Warum Gäste uns wählen" };

const USPSection = () => {
  const lang = useLang();

  return (
    <section className="py-14 md:py-16 bg-white">
      <div className="container">
        <h2 className="sr-only">{HEADING[lang]}</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {USPS[lang].map((usp, index) => (
            <ScrollReveal key={usp.title} delay={index * 100}>
              <div className="flex md:flex-row flex-col items-center md:items-start gap-4 text-center md:text-left">
                <div className="shrink-0 w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <usp.icon className="text-primary" size={24} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-foreground mb-1">{usp.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{usp.text}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default USPSection;
