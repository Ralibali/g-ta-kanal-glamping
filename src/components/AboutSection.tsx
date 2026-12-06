import { ArrowRight } from "lucide-react";
import deck from "@/assets/glamping-exterior-deck.jpg";
import deckSmall from "@/assets/glamping-exterior-deck-720.webp";
import { useLang, t } from "@/i18n/LanguageContext";

export default function AboutSection() {
  const lang = useLang();
  return <section id="om-oss" className="canal-place canal-wrap">
    <figure>
      <img src={deck} srcSet={`${deckSmall} 720w, ${deck} 1080w`} sizes="(min-width: 800px) 48vw, 100vw"
        width="1080" height="1080" loading="lazy" decoding="async"
        alt={t(lang, "Stolar på trädäcket utanför ett öppet tält i Berg", "Chairs on the wooden deck outside an open tent in Berg", "Stühle auf der Holzterrasse vor einem offenen Zelt in Berg")} />
    </figure>
    <div className="canal-place-copy">
      <h2>{t(lang, "Från trädäcket till slusstrappan.", "From your deck to the locks.", "Von der Terrasse zur Schleusentreppe.")}</h2>
      <p>{t(lang, "Vi har tre tält på ängen vid Oscars sluss i Berg. Slå dig ner på trädäcket med en kopp kaffe, eller följ kanalen till båtarna som tar sig genom Carl Johans sju slussar ner mot Roxen.",
        "Our three tents stand in the meadow by Oscars Lock in Berg. Take your coffee out onto the deck, or follow the canal to watch boats make their way down the seven Carl Johan locks towards Lake Roxen.",
        "Unsere drei Zelte stehen auf der Wiese an der Oscar-Schleuse in Berg. Trinken Sie Ihren Kaffee auf der Holzterrasse oder folgen Sie dem Kanal. An der Carl-Johan-Schleusentreppe fahren die Boote durch sieben Kammern hinunter zum Roxen.")}</p>
      <p>{t(lang, "När du kommer är sängen bäddad och handdukarna ligger framme. I tältet finns värme, el och en minikyl. Till servicehuset med dusch och toalett är det ungefär 150 meter.",
        "When you arrive, the bed is made and the towels are ready. Each tent has heating, electricity and a mini fridge. The shared showers and toilets are about 150 metres away.",
        "Bei Ihrer Ankunft sind die Betten bezogen und die Handtücher liegen bereit. Jedes Zelt hat Heizung, Strom und einen Minikühlschrank. Zu den gemeinsamen Duschen und Toiletten gehen Sie etwa 150 Meter.")}</p>
      <a className="canal-link" href={lang === "sv" ? "/boende-bergs-slussar" : "/" + lang + "/glamping-linkoping"}>{t(lang, "Mer om boendet vid Bergs slussar", "More about staying in Berg", "Mehr zur Unterkunft in Berg")} <ArrowRight size={17} aria-hidden="true" /></a>
    </div>
  </section>;
}
