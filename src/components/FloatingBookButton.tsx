import { useLang } from "@/i18n/LanguageContext";
import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";

const openChat = (lang: string) => {
  trackEvent("Contact Click", {
    product_category: "contact",
    source: "floating_button",
    language: lang,
  });
  window.dispatchEvent(new CustomEvent("open-chat"));
};

/** On a phone the button would cover booking fields, so it steps aside while the form is on screen. */
function coversBookingForm(): boolean {
  if (window.innerWidth >= 768) return false;
  const booking = document.getElementById("boka");
  if (!booking) return false;
  const rect = booking.getBoundingClientRect();
  return rect.top < window.innerHeight && rect.bottom > 0;
}

const FloatingBookButton = () => {
  const lang = useLang();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const update = () => setHidden(coversBookingForm());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (hidden) return null;

  return (
    <button
      onClick={() => openChat(lang)}
      aria-label={lang === "en" ? "Contact us" : "Kontakta oss"}
      className="fixed bottom-5 right-5 md:bottom-6 md:right-6 z-[60] inline-flex items-center gap-2 bg-card/95 backdrop-blur border border-border text-foreground text-sm font-medium px-4 py-2.5 rounded-full shadow-lg hover:bg-card transition-colors"
    >
      <MessageCircle size={16} className="text-primary" />
      {lang === "en" ? "Contact us" : "Kontakta oss"}
    </button>
  );
};

export default FloatingBookButton;
