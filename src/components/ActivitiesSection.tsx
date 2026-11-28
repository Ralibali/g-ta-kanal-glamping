import { Waves, Footprints, Bike, Landmark } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import ScrollReveal from "./ScrollReveal";

const COPY = {
  sv: {
    title: "Aktiviteter vid Göta kanal och Bergs Slussar",
    lead: "Slusstrappan ligger runt hörnet – båtliv, caféer, cykelleden och Roxen når du till fots.",
    items: [
      { icon: Waves, title: "Paddleboard på kanalen", text: "Hyr SUP-bräda direkt på plats och glid ut på Göta kanal." },
      { icon: Footprints, title: "Vandring & natur", text: "Promenadstråk längs kanalen, Stjärnorpsravinen och Roxens strand." },
      { icon: Bike, title: "Cykla längs kanalen", text: "Göta kanals cykelled passerar Berg – cykeluthyrning finns i närheten." },
      { icon: Landmark, title: "Historia runt hörnet", text: "Slusstrappan i Berg och Vreta klosters ruin – Sveriges äldsta kloster." },
    ],
  },
  en: {
    title: "Things to do at Bergs Slussar",
    lead: "The lock staircase is just around the corner – boats, cafés, the canal cycle path and Lake Roxen are all within walking distance.",
    items: [
      { icon: Waves, title: "Paddleboard on the canal", text: "Rent a SUP right on site and glide out onto the Göta Canal." },
      { icon: Footprints, title: "Walks & nature", text: "Paths along the canal, the Stjärnorp ravine and the shores of Lake Roxen." },
      { icon: Bike, title: "Cycle the canal", text: "The Göta Canal cycle route passes Berg – bike rental nearby." },
      { icon: Landmark, title: "History next door", text: "The Berg lock staircase and the ruins of Vreta Abbey, Sweden's oldest monastery." },
    ],
  },
  de: {
    title: "Aktivitäten an den Bergs Slussar",
    lead: "Die Schleusentreppe liegt gleich um die Ecke – Boote, Cafés, der Kanalradweg und der See Roxen sind zu Fuß erreichbar.",
    items: [
      { icon: Waves, title: "Stand-up-Paddling", text: "SUP-Board direkt vor Ort mieten und über den Göta-Kanal gleiten." },
      { icon: Footprints, title: "Wandern & Natur", text: "Wege entlang des Kanals, die Schlucht von Stjärnorp und das Ufer des Roxen." },
      { icon: Bike, title: "Radfahren am Kanal", text: "Der Göta-Kanal-Radweg führt durch Berg – Fahrradverleih in der Nähe." },
      { icon: Landmark, title: "Geschichte nebenan", text: "Die Schleusentreppe von Berg und die Ruine von Vreta Kloster, Schwedens ältestem Kloster." },
    ],
  },
};

const GRADIENTS = ["from-primary to-primary/70", "from-primary/90 to-primary/60", "from-primary/80 to-primary/50", "from-[hsl(140_35%_18%)] to-primary/70"];

const ActivitiesSection = () => {
  const lang = useLang();
  const c = COPY[lang];

  return (
    <section id="aktiviteter" className="py-24 md:py-32 bg-background scroll-mt-20">
      <div className="container">
        <ScrollReveal className="text-center mb-14 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{c.title}</h2>
          <p className="text-muted-foreground text-lg">{c.lead}</p>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {c.items.map((item, index) => (
            <ScrollReveal key={item.title} delay={index * 100}>
              <div className={`h-full bg-gradient-to-br ${GRADIENTS[index]} rounded-3xl p-6 text-white group hover:shadow-xl transition-shadow`}>
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <item.icon className="text-white" size={24} aria-hidden="true" />
                </div>
                <h3 className="font-serif text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-white/85 text-sm leading-relaxed">{item.text}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ActivitiesSection;
