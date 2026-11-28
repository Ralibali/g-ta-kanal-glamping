import { Sparkles } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS } from "@/config/business";

const COPY = {
  sv: {
    title: "Nytt 2027: besökscentrum vid Bergs slussar",
    text: "Göta kanalbolag bygger ett besökscentrum med utställning, restaurang och café nära glampingen. Det planeras öppna sommaren 2027. Fram till dess pågår byggarbeten i närheten och utsikten kan tillfälligt begränsas av en arbetsväg – själva arbetet stör inte vistelsen.",
    link: "Läs mer hos Göta kanal",
  },
  en: {
    title: "New for 2027: visitor centre at Bergs Locks",
    text: "The Göta Canal Company is building a visitor centre with an exhibition, restaurant and café near the glamping site, scheduled to open in summer 2027. Until then there is construction nearby and the view may be partly limited by a work road – the work itself does not disturb your stay.",
    link: "Read more at Göta Canal",
  },
  de: {
    title: "Neu 2027: Besucherzentrum an den Bergs-Schleusen",
    text: "Die Göta-Kanal-Gesellschaft baut in der Nähe des Glampingplatzes ein Besucherzentrum mit Ausstellung, Restaurant und Café. Die Eröffnung ist für Sommer 2027 geplant. Bis dahin wird in der Nähe gebaut, und die Aussicht kann vorübergehend durch eine Baustraße eingeschränkt sein – die Arbeiten selbst stören Ihren Aufenthalt nicht.",
    link: "Mehr beim Göta-Kanal",
  },
};

/** Information om Göta kanalbolags bygge – visas vid bokningen så att gästen vet innan hen bokar. */
const VisitorCentreNotice = ({ tone = "light" }: { tone?: "light" | "dark" }) => {
  const lang = useLang();
  const c = COPY[lang];
  const dark = tone === "dark";

  return (
    <aside
      className={`rounded-2xl p-5 flex gap-4 items-start text-left ${
        dark ? "bg-white/10 border border-white/15" : "bg-secondary border border-border/50"
      }`}
    >
      <Sparkles className={`${dark ? "text-accent" : "text-accent"} shrink-0 mt-0.5`} size={20} aria-hidden="true" />
      <div>
        <p className={`font-semibold text-sm mb-1 ${dark ? "text-primary-foreground" : "text-foreground"}`}>{c.title}</p>
        <p className={`text-sm leading-relaxed ${dark ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
          {c.text}{" "}
          <a
            href={BUSINESS.visitorCentreUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline underline-offset-4 ${dark ? "text-primary-foreground" : "text-foreground"}`}
          >
            {c.link}
          </a>
        </p>
      </div>
    </aside>
  );
};

export default VisitorCentreNotice;
