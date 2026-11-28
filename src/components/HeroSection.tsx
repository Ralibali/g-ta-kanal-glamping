import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import heroDesktop from "@/assets/glamping-entrance-dusk.webp";
import heroMobile from "@/assets/glamping-exterior-deck.webp";
import slideNight from "@/assets/glamping-night-lights.webp";
import slideSunset from "@/assets/glamping-sunset.webp";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS, bookingPath, ratingLabel } from "@/config/business";
import StarRow from "@/components/StarRow";

const soldOut = BUSINESS.lastSeasonSoldOut;

const COPY = {
  sv: {
    eyebrow: soldOut.value
      ? `Sommaren ${soldOut.year} blev fullbokad – boka ${BUSINESS.seasonYear} tidigt`
      : `Säsong ${BUSINESS.seasonYear} · ${BUSINESS.seasonMonths.sv}`,
    h1: "Glamping Bergs Slussar",
    h1Sub: "– vid Göta kanal utanför Linköping",
    lead: "Ombonade tält med bäddade sängar, värme, el och kylskåp – mitt vid slusstrappan i Berg, 15 minuter från Linköping. Allt ingår, frukost finns som tillval.",
    cta: "Se lediga datum & priser",
    secondary: "Se tälten",
    cancel: "Kostnadsfri avbokning upp till 5 dagar före ankomst",
    included: "Sänglinne, handdukar & städning ingår",
    alt: "Glampingtält vid Bergs slussar och Göta kanal i Östergötland",
    slides: "Bildspel",
  },
  en: {
    eyebrow: soldOut.value
      ? `Summer ${soldOut.year} sold out – book ${BUSINESS.seasonYear} early`
      : `Season ${BUSINESS.seasonYear} · ${BUSINESS.seasonMonths.en}`,
    h1: "Glamping at Bergs Slussar",
    h1Sub: "– by the Göta Canal near Linköping",
    lead: "Cosy tents with made-up beds, heating, electricity and a fridge – right by the lock staircase in Berg, 15 minutes from Linköping. Everything included; breakfast available as an add-on.",
    cta: "See dates & prices",
    secondary: "See the tents",
    cancel: "Free cancellation up to 5 days before arrival",
    included: "Linen, towels & cleaning included",
    alt: "Glamping tents at Bergs Locks by the Göta Canal, Sweden",
    slides: "Image slides",
  },
  de: {
    eyebrow: soldOut.value
      ? `Sommer ${soldOut.year} ausgebucht – ${BUSINESS.seasonYear} frühzeitig buchen`
      : `Saison ${BUSINESS.seasonYear} · ${BUSINESS.seasonMonths.de}`,
    h1: "Glamping an den Bergs Slussar",
    h1Sub: "– am Göta-Kanal bei Linköping",
    lead: "Gemütliche Zelte mit bezogenen Betten, Heizung, Strom und Kühlschrank – direkt an der Schleusentreppe von Berg, 15 Minuten von Linköping. Alles inklusive, Frühstück zubuchbar.",
    cta: "Termine & Preise ansehen",
    secondary: "Zelte ansehen",
    cancel: "Kostenlose Stornierung bis 5 Tage vor Anreise",
    included: "Bettwäsche, Handtücher & Endreinigung inklusive",
    alt: "Glamping-Zelte an den Bergs-Schleusen am Göta-Kanal, Schweden",
    slides: "Bildergalerie",
  },
};

const SLIDE_COUNT = 3;

const HeroSection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const [extraSlides, setExtraSlides] = useState(false);
  const [current, setCurrent] = useState(0);
  const backgroundRef = useRef<HTMLDivElement>(null);

  // Fler bilder laddas först när sidan är klar – startbilden får all bandbredd.
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setExtraSlides(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!extraSlides) return;
    const timer = window.setInterval(() => setCurrent((value) => (value + 1) % SLIDE_COUNT), 6000);
    return () => window.clearInterval(timer);
  }, [extraSlides]);

  // Lätt parallax på dator utan att React ritar om vid varje scroll.
  useEffect(() => {
    const element = backgroundRef.current;
    if (!element || !window.matchMedia?.("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        element.style.transform = `translate3d(0, ${Math.min(window.scrollY, 900) * 0.25}px, 0) scale(1.05)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const slideClass = (index: number) =>
    `absolute inset-0 h-full w-full object-cover transition-opacity [transition-duration:1800ms] ${current === index ? "opacity-100" : "opacity-0"}`;

  return (
    <section className="relative h-dvh min-h-[640px] flex items-center justify-center overflow-hidden" aria-labelledby="hero-title">
      <div ref={backgroundRef} className="absolute inset-0 scale-105">
        <picture>
          <source media="(min-width: 768px)" srcSet={heroDesktop} />
          <img
            src={heroMobile}
            alt={c.alt}
            width={1080}
            height={1080}
            fetchPriority="high"
            decoding="async"
            className={slideClass(0)}
          />
        </picture>
        {extraSlides &&
          [slideNight, slideSunset].map((src, index) => (
            <img key={src} src={src} alt="" aria-hidden="true" decoding="async" className={slideClass(index + 1)} />
          ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

      <div className="relative z-10 text-center px-6 md:px-4 max-w-4xl mx-auto pt-16">
        <p className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-4 py-1.5 text-white text-xs md:text-sm font-semibold tracking-wide mb-5">
          {c.eyebrow}
        </p>
        <h1 id="hero-title" className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[0.98] mb-5 md:mb-6">
          {c.h1}
          <span className="block italic font-normal text-white/90 mt-2 text-3xl md:text-5xl lg:text-[3.5rem]">{c.h1Sub}</span>
        </h1>
        <p className="text-white text-base md:text-xl font-sans mb-7 md:mb-8 max-w-2xl mx-auto leading-relaxed">{c.lead}</p>

        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center mb-7">
          <a
            href={bookingPath(lang)}
            data-track="hero_book"
            className="bg-accent text-accent-foreground px-8 md:px-10 py-3.5 md:py-4 rounded-full text-base md:text-lg font-semibold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {c.cta}
          </a>
          <a
            href="#talten"
            className="border-2 border-white/40 text-white px-8 md:px-10 py-3.5 md:py-4 rounded-full text-base md:text-lg font-semibold backdrop-blur-sm hover:bg-white/10 transition-colors"
          >
            {c.secondary}
          </a>
        </div>

        <ul className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-x-6 gap-y-2 text-white/90 text-sm">
          <li>
            <a
              href={BUSINESS.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:underline underline-offset-4"
            >
              <StarRow className="w-4 h-4 text-accent" />
              {ratingLabel(lang)}
            </a>
          </li>
          <li className="hidden sm:block">{c.cancel}</li>
          <li>{c.included}</li>
        </ul>
      </div>

      {extraSlides && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2.5" role="group" aria-label={c.slides}>
          {Array.from({ length: SLIDE_COUNT }, (_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`${index + 1} / ${SLIDE_COUNT}`}
              aria-pressed={index === current}
              className={`h-1 rounded-full transition-all duration-500 ${index === current ? "w-8 bg-white/80" : "w-3 bg-white/30"}`}
            />
          ))}
        </div>
      )}

      <a href="#talten" aria-label={c.secondary} className="absolute bottom-7 left-1/2 -translate-x-1/2 text-white/60 animate-bounce motion-reduce:animate-none">
        <ChevronDown size={28} />
      </a>
    </section>
  );
};

export default HeroSection;
