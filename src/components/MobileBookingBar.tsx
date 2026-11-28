import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS, bookingPath, fromPriceLabel } from "@/config/business";

const COPY = {
  sv: { title: "Bergs Slussar Glamping", included: "Allt ingår", cta: "Se lediga datum", contact: "Kontakta oss" },
  en: { title: "Bergs Slussar Glamping", included: "Everything included", cta: "See dates", contact: "Contact us" },
  de: { title: "Bergs Slussar Glamping", included: "Alles inklusive", cta: "Termine", contact: "Kontakt" },
};

/** Fast bokningsrad på mobil. Innehåller även kontaktknappen så att inget täcker "Boka". */
const MobileBookingBar = () => {
  const lang = useLang();
  const c = COPY[lang];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const pastHero = window.scrollY > 500;
      const booking = document.getElementById("boka");
      if (!booking) return setVisible(pastHero);
      const rect = booking.getBoundingClientRect();
      setVisible(pastHero && !(rect.top < window.innerHeight && rect.bottom > 0));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-lg border-t border-border/50 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("open-chat"))}
          aria-label={c.contact}
          className="shrink-0 w-11 h-11 rounded-full border border-border flex items-center justify-center text-primary"
        >
          <MessageCircle size={18} aria-hidden="true" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-foreground truncate">{c.title}</p>
          <p className="text-xs text-muted-foreground font-medium truncate">
            {BUSINESS.fromPricePerNightSek ? fromPriceLabel(lang) : c.included}
          </p>
        </div>
        <a
          href={bookingPath(lang)}
          data-track="mobile_bar_book"
          className="inline-flex items-center bg-primary text-primary-foreground px-5 py-3 rounded-full text-sm font-bold shadow-lg shadow-primary/25 active:scale-95 transition-transform whitespace-nowrap"
        >
          {c.cta}
        </a>
      </div>
    </div>
  );
};

export default MobileBookingBar;
