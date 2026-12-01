import { bookUrl, rate, rating } from "@/data/lodging";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import heroImg from "@/assets/glamping-sunset.jpg";
import heroImg2 from "@/assets/glamping-night-lights.jpg";
import heroImg3 from "@/assets/glamping-exterior-deck.jpg";
import { useLang, t } from "@/i18n/LanguageContext";

import sunsetMobile from "@/assets/glamping-sunset-720.webp";
import lightsMobile from "@/assets/glamping-night-lights-720.webp";
import deckMobile from "@/assets/glamping-exterior-deck-720.webp";
const mobileSlides = [sunsetMobile, lightsMobile, deckMobile];
const slides = [heroImg, heroImg2, heroImg3];

const HeroSection = () => {
  const lang = useLang();
  const [paused, setPaused] = useState(false);
  const [current, setCurrent] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section className="relative h-dvh min-h-[600px] flex items-center justify-center overflow-hidden">
      {slides.map((img, i) => (
        <img
          key={i}
          src={img}
          srcSet={`${mobileSlides[i]} 720w, ${img} 1080w`}
          sizes="100vw"
          alt={i === 0 ? "Glamping tält vid Göta kanal, Bergs Slussar i Östergötland" : ""}
          width={1920}
          height={1280}
          fetchPriority={i === 0 ? "high" : "low"}
          loading={i === 0 ? "eager" : "lazy"}
          decoding={i === 0 ? "sync" : "async"}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[2000ms]"
          style={{
            opacity: i === current ? 1 : 0,
            transform: `translateY(${scrollY * 0.3}px) scale(1.1)`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 text-center px-6 md:px-4 max-w-4xl mx-auto">
        <motion.h1
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0 }}
          className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[0.95] mb-5 md:mb-6"
        >
          Bergs Slussar Glamping <span className="block italic font-normal text-white/90 mt-2">
            {t(lang, "– glampingtält vid Göta kanal", "– tents by the Göta Canal", "– Glamping am Göta-Kanal")}
          </span>
        </motion.h1>

        <motion.p
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="text-white text-base md:text-xl font-sans mb-6 md:mb-8 max-w-2xl mx-auto leading-relaxed"
        >
          {t(lang, `Bo vid Oscars sluss, några minuters promenad från slusstrappan och cirka 15 minuter från Linköping. Från ${rate()} kr per natt för en vuxen.`,
            `Stay at Oscars Lock, a short walk from the lock staircase and about 15 minutes from Linköping. From SEK ${rate("en")} per night for one adult.`,
            `Wenige Gehminuten von der Schleusentreppe und etwa 15 Autominuten von Linköping. Ab ${rate("de")} SEK pro Nacht für einen Erwachsenen.`)}
        </motion.p>

        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center justify-center gap-1 mb-6"
        >
          <a href="#omdomen" className="text-white text-sm underline underline-offset-4">
            {rating.value.toLocaleString(lang)}/5 · {rating.count} {t(lang, "gästomdömen", "guest reviews", "Gästebewertungen")}
          </a>
        </motion.div>

        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center"
        >
          <motion.a
            href={bookUrl(lang)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-accent text-accent-foreground px-8 md:px-10 py-3.5 md:py-4 rounded-full text-base md:text-lg font-semibold shadow-lg"
          >
            {t(lang, "Boka nu", "Book now", "Jetzt buchen")}
          </motion.a>
          <motion.a
            href="#talten"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="border-2 border-white/30 text-white px-8 md:px-10 py-3.5 md:py-4 rounded-full text-base md:text-lg font-semibold backdrop-blur-sm hover:bg-white/10 transition-colors"
          >
            {t(lang, "Se tälten", "See the tents", "Zelte ansehen")}
          </motion.a>
        </motion.div>
      </div>

      <button type="button" className="absolute bottom-4 right-4 z-10 min-h-11 rounded-full bg-black/60 px-4 text-sm text-white" onClick={() => setPaused(!paused)}>{paused ? t(lang, "Spela bildspel", "Play slideshow", "Diashow starten") : t(lang, "Pausa bildspel", "Pause slideshow", "Diashow pausieren")}</button>
      {/* Slide indicators */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2.5" role="tablist" aria-label={lang === "en" ? "Hero image slides" : "Bildspel"}>
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            role="tab"
            aria-selected={i === current}
            aria-label={lang === "en" ? `Go to slide ${i + 1}` : `Gå till bild ${i + 1}`}
            className={`h-1 rounded-full transition-all duration-500 ${i === current ? "w-8 bg-white/80" : "w-3 bg-white/30"}`}
          />
        ))}
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown className="text-white/50" size={28} />
      </motion.div>
    </section>
  );
};

export default HeroSection;
