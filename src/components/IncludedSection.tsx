import { useLang, t } from "@/i18n/LanguageContext";

export default function IncludedSection() {
  const lang = useLang();
  return <section className="canal-included canal-wrap">
    <h2>{t(lang, "Det här ingår.", "What’s included.", "Das ist inklusive.")}</h2>
    <div>
      <ul>
        <li>{t(lang, "Bäddade sängar, sänglinne och handdukar", "Made beds, bed linen and towels", "Bezogene Betten, Bettwäsche und Handtücher")}</li>
        <li>{t(lang, "Värme, eluttag och fläkt", "Heating, power sockets and a fan", "Heizung, Steckdosen und Ventilator")}</li>
        <li>{t(lang, "Kaffe, te och en flaska vatten", "Coffee, tea and a bottle of water", "Kaffee, Tee und eine Flasche Wasser")}</li>
        <li>{t(lang, "Tillgång till servicehuset och städning vid avresa", "Access to the shared showers and toilets, and cleaning on departure", "Zugang zum Servicehaus und Endreinigung")}</li>
      </ul>
      <h3>{t(lang, "Minikyl i tältet", "Mini fridge in your tent", "Minikühlschrank im Zelt")}</h3>
      <p>{t(lang, "Ta gärna med egen frukost och förvara den i minikylen. Vi erbjuder ingen frukost under säsongen 2027.", "Bring your own breakfast and keep it in the mini fridge. We do not serve breakfast during the 2027 season.", "Sie können Ihr eigenes Frühstück mitbringen und im Minikühlschrank aufbewahren. In der Saison 2027 bieten wir kein Frühstück an.")}</p>
    </div>
  </section>;
}
