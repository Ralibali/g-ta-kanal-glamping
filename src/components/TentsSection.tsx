import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { tents } from "@/data/tents";
import { t, useLang } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import "./TentsSection.css";

export default function TentsSection() {
  const lang = useLang();
  const [showLargerTents, setShowLargerTents] = useState(false);
  const visibleTents = showLargerTents ? tents.filter(tent => tent.guests >= 4) : tents;
  const all = t(lang, "Alla tält", "All tents", "Alle Zelte");
  const larger = t(lang, "För 3–4 gäster", "For 3–4 guests", "Für 3–4 Gäste");

  return (
    <section id="talten" className="canal-tents canal-wrap" aria-labelledby="tents-heading">
      <div className="canal-tents-heading">
        <div>
          <h2 id="tents-heading">{t(lang, "Välj ditt tält", "Choose your tent", "Wählen Sie Ihr Zelt")}</h2>
          <p>{t(lang, "I alla tre finns en bäddad dubbelsäng, värme och minikyl.", "All three have a made-up double bed, heating and a mini fridge.", "Alle drei haben ein bezogenes Doppelbett, eine Heizung und einen Minikühlschrank.")}</p>
        </div>
        <div role="group" className="canal-tents-filter" aria-label={t(lang, "Filtrera efter sällskap", "Filter by group size", "Nach Gruppengröße filtern")}>
          <button type="button" aria-pressed={!showLargerTents} onClick={() => setShowLargerTents(false)}>{all}</button>
          <button type="button" aria-pressed={showLargerTents} onClick={() => setShowLargerTents(true)}>{larger}</button>
        </div>
      </div>

      <p className="sr-only" role="status">{t(lang, `${visibleTents.length} tält visas`, `${visibleTents.length} tents shown`, `${visibleTents.length} Zelte werden angezeigt`)}</p>
      <div className="canal-tents-grid">
        {visibleTents.map(tent => (
          <article key={tent.number} className="canal-tent-card">
            <div className="canal-tent-photo">
              <img src={tent.image} alt={tent.photoAlt[lang]} width={640} height={480} loading="lazy" decoding="async" />
            </div>
            <div className="canal-tent-body">
              <p className="canal-tent-capacity">
                {t(lang, `Tält ${tent.number} · Upp till ${tent.guests} gäster`, `Tent ${tent.number} · Up to ${tent.guests} guests`, `Zelt ${tent.number} · Bis zu ${tent.guests} Gäste`)}
              </p>
              <h3>{tent.name}</h3>
              <p>{tent.sofaBed
                ? t(lang, "Dubbelsäng och en mindre bäddsoffa för två.", "A double bed and a small sofa bed for two.", "Doppelbett und ein kleines Schlafsofa für zwei.")
                : t(lang, "En dubbelsäng för en eller två.", "One double bed for one or two.", "Ein Doppelbett für eine oder zwei Personen.")}</p>
              <Link to={`?talt=${tent.number}#bokningskalender`} className="canal-tent-dates"
                onClick={() => trackEvent("Booking Started", { language: lang, product_category: "booking", source: `tent_${tent.number}` })}>
                <span>{t(lang, "Se lediga datum", "Check dates", "Verfügbarkeit prüfen")}<span className="sr-only">{t(lang, ` för ${tent.name}`, ` for ${tent.name}`, ` für ${tent.name}`)}</span></span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
