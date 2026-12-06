import { useEffect, useState } from "react";
import { rate } from "@/data/lodging";
import { t, useLang } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import FloatingBookButton from "./FloatingBookButton";

export default function MobileBookingBar() {
  const lang = useLang();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("start");
    const booking = document.getElementById("boka");
    if (!hero || !booking) return;

    const update = () => {
      const rect = booking.getBoundingClientRect();
      const bookingInView = rect.top < window.innerHeight && rect.bottom > 0;
      setVisible(hero.getBoundingClientRect().bottom <= 0 && !bookingInView);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <>
    <FloatingBookButton />
    {visible && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-3 pt-2 text-foreground shadow-[0_-4px_20px_rgb(0_0_0/0.06)] md:hidden"
      style={{ paddingBottom: "calc(8px + env(safe-area-inset-bottom, 0px))" }}>
      <div className="mx-auto flex max-w-lg items-center gap-2">
        <p className="min-w-0 flex-1 leading-tight">
          <strong className="block text-sm">{t(lang, `Från ${rate()} kr`, `From SEK ${rate("en")}`, `Ab ${rate("de")} SEK`)}</strong>
          <span className="text-xs">{t(lang, "per natt · 1 vuxen", "per night · 1 adult", "pro Nacht · 1 Erw.")}</span>
        </p>
        <a href="#boka" onClick={() => trackEvent("Booking Started", { language: lang, product_category: "booking", source: "mobile_booking_bar" })}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-4 text-center text-sm font-semibold text-primary-foreground">
          {t(lang, "Se lediga datum", "Check dates", "Freie Termine")}
        </a>
        <FloatingBookButton compact />
      </div>
    </div>}
  </>;
}
