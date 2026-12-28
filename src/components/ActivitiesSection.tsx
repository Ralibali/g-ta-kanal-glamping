import { ArrowRight, Plus } from "lucide-react";
import canal from "@/assets/glamping-nature-kids.jpg";
import canalSmall from "@/assets/glamping-nature-kids-720.webp";
import { useLang, t } from "@/i18n/LanguageContext";

export default function ActivitiesSection() {
  const lang = useLang();
  const routes = [
    {
      title: t(lang, "Till fots längs slussarna", "Walk the flight of locks", "Zu Fuß an den Schleusen"),
      body: t(lang, "Gå från tältet till gästhamnen och följ Carl Johans slusstrappa ner mot Roxen. På vägen tillbaka kan du stanna till vid hamnbassängen. Kontrollera öppettiderna om du vill äta i Berg, särskilt i maj och september.",
        "Walk from your tent to the marina, then follow the Carl Johan locks down towards Lake Roxen. Stop by the harbour basin on the way back. If you plan to eat in Berg, check opening times, especially in May and September.",
        "Gehen Sie vom Zelt zum Gästehafen und an der Carl-Johan-Schleusentreppe hinunter zum Roxen. Auf dem Rückweg lohnt sich ein Halt am Hafenbecken. Wenn Sie in Berg essen möchten, prüfen Sie vor allem im Mai und September die Öffnungszeiten."),
      guide: "/blogg/bergs-slussar-guide", label: "Läs guiden till Bergs slussar",
    },
    {
      title: t(lang, "På cykel mot Ljungsbro", "Cycle towards Ljungsbro", "Mit dem Rad nach Ljungsbro"),
      body: t(lang, "Cykla västerut på dragvägen mot Ljungsbro. Vänd när det passar och följ vattnet tillbaka till tältet. Behöver du hyra cykel, kontrollera öppettider och tillgång hos uthyraren innan du ger dig av.",
        "Head west along the towpath towards Ljungsbro. Turn back whenever you like and follow the water home to your tent. If you need a hire bike, check opening hours and availability with the local rental shop before setting off.",
        "Fahren Sie auf dem Treidelweg nach Westen in Richtung Ljungsbro. Sie können jederzeit umkehren und am Wasser entlang zum Zelt zurückfahren. Wenn Sie ein Rad mieten möchten, prüfen Sie vorher Öffnungszeiten und Verfügbarkeit."),
      guide: "/glamping-gota-kanal", label: "Upptäck mer längs Göta kanal",
    },
    {
      title: t(lang, "Med barn vid kanalen", "Beside the canal with children", "Mit Kindern am Kanal"),
      body: t(lang, "Ta med fika och välj en plats där ni kan se båtarna slussas. Promenaden mellan gästhamnen och slusstrappan går att göra i barnens takt. Håll de minsta nära vid vattnet och slussportarna.",
        "Pack a snack and find a spot to watch the boats go through the locks. The stretch from the marina to the lock staircase is easy to take at a child's pace. Keep little ones close by the water and lock gates.",
        "Packen Sie eine kleine Stärkung ein und suchen Sie sich einen Platz mit Blick auf die Boote. Vom Gästehafen zur Schleusentreppe können Kinder das Tempo bestimmen. Behalten Sie die Kleinen am Wasser und an den Schleusentoren dicht bei sich."),
      guide: "/blogg/gota-kanal-med-barn", label: "Tips för Göta kanal med barn",
    },
  ];
  return <section id="aktiviteter" className="canal-outings">
    <div className="canal-wrap outings-grid">
      <div>
        <h2>{t(lang, "En dag i Berg.", "A day in Berg.", "Ein Tag in Berg.")}</h2>
        <p className="outings-lead">{t(lang, "Tre utflykter med tältet som utgångspunkt.", "Three ways to explore from your tent.", "Drei Ausflüge, die direkt am Zelt beginnen.")}</p>
        {routes.map((route, i) => <details key={route.guide} name="bergs-outings" open={i === 0} className="outing-route">
          <summary>{route.title}<Plus size={18} aria-hidden="true" /></summary>
          <p>{route.body}</p>
          {lang === "sv" && <a className="canal-link" href={route.guide}>{route.label} <ArrowRight size={16} aria-hidden="true" /></a>}
        </details>)}
      </div>
      <img src={canal} srcSet={`${canalSmall} 720w, ${canal} 1000w`} sizes="(min-width: 800px) 48vw, calc(100vw - 40px)" width="1080" height="720" loading="lazy" decoding="async" alt={t(lang, "Två barn promenerar vid vattnet i kvällssolen", "Two children walk by the water in the evening sun", "Zwei Kinder gehen in der Abendsonne am Wasser entlang")} />
    </div>
  </section>;
}
