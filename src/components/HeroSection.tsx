import { money, season, stayDate } from "@/data/season";
import { ArrowDown, ArrowRight } from "lucide-react";
import entrance from "@/assets/img_9376.webp";
import portrait from "@/assets/bergs-entrance-portrait.webp";
import entranceMedium from "@/assets/bergs-entrance-800.webp";
import { trackEvent } from "@/lib/analytics";
import { rating } from "@/data/lodging";
import { useLang, t } from "@/i18n/LanguageContext";

export default function HeroSection() {
  const lang = useLang();
  return <>
    <section id="start" className="canal-hero">
      <picture className="canal-hero-photo">
        <source media="(max-width: 650px) and (orientation: portrait)" srcSet={portrait} width="675" height="900" />
        <img src={entrance} srcSet={`${entranceMedium} 800w, ${entrance} 1200w`}
          sizes="100vw" width="1200" height="900" fetchPriority="high"
          alt={t(lang, "En upplyst träportal leder genom ängen till de tre glampingtälten i Berg.", "A lit wooden arch opens onto the meadow and the three tents in Berg.", "Ein beleuchtetes Holztor führt über die Wiese zu den drei Zelten in Berg.")} />
      </picture>
      <div className="canal-hero-content canal-wrap">
        <h1>
          <span className="sr-only">Bergs Slussar Glamping · </span>
          {t(lang, "Somna vid", "Sleep by the", "Schlafen am")}{" "}<br />
          {t(lang, "Göta kanal.", "Göta Canal.", "Göta-Kanal.")}
        </h1>
        <div className="canal-hero-intro">
          <p>{t(lang, "Glamping i Östergötland, en kvart från Linköping. Tre tält med bäddade sängar och egen uteplats, en kort promenad från kanalen.",
            "Follow the meadow path at Oscars Lock. Three tents await, each with a made-up bed, its own deck and the canal a short walk away.",
            "Folgen Sie dem Wiesenweg an der Oscar-Schleuse. Hier stehen drei Zelte mit bezogenen Betten und eigener Terrasse. Zum Kanal sind es nur wenige Schritte.")}</p>
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div>
              <dt>{t(lang, "Första natten", "First night", "Erste Nacht")}</dt>
              <dd className="text-base font-semibold"><time dateTime={season.firstNight}>{stayDate(season.firstNight, lang)}</time></dd>
            </div>
            <div>
              <dt>{t(lang, "Sista natten", "Last night", "Letzte Nacht")}</dt>
              <dd className="text-base font-semibold"><time dateTime={season.lastNight}>{stayDate(season.lastNight, lang)}</time></dd>
            </div>
          </dl>
          <div className="canal-hero-actions">
            <a className="canal-book" href="#boka" onClick={() => trackEvent("Booking Started", { language: lang, product_category: "booking", source: "home_hero" })}>{t(lang, "Se lediga datum", "Check dates", "Freie Termine")} <ArrowRight size={19} aria-hidden="true" /></a>
            <a className="canal-secondary" href="#talten">{t(lang, "Jämför tälten", "Compare tents", "Zelte vergleichen")} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
    <div className="canal-wrap">
      <dl className="canal-facts">
        <div><dt>{t(lang, "En vuxen per natt, från", "One adult per night, from", "Ein Erwachsener pro Nacht, ab")}</dt>
          <dd><a href="#boka">{money(season.adultRates[0], lang)}</a></dd></div>
        <div><dt>{t(lang, "Två vuxna per natt, från", "Two adults per night, from", "Zwei Erwachsene pro Nacht, ab")}</dt>
          <dd><a href="#boka">{money(season.adultRates[1], lang)}</a></dd></div>
        <div><dt>{rating.count} {t(lang, "gästomdömen", "guest reviews", "Gästebewertungen")}</dt>
          <dd><a href="#omdomen">{rating.value.toLocaleString(lang)} / 5</a></dd></div>
        <div><dt>{t(lang, "Med bil från Linköping", "Drive from Linköping", "Mit dem Auto ab Linköping")}</dt>
          <dd><a href="#kontakt">{t(lang, "Ca 15 min", "About 15 min", "Ca. 15 Min.")}</a></dd></div>
      </dl>
    </div>
  </>;
}
