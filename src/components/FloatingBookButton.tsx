import { useLang } from "@/i18n/LanguageContext";
import { MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const LABELS = { sv: "Kontakta oss", en: "Contact us", de: "Kontakt" };

const openChat = (lang: string) => {
  trackEvent("Contact Click", {
    product_category: "contact",
    source: "floating_button",
    language: lang,
  });
  window.dispatchEvent(new CustomEvent("open-chat"));
};

/** Kontaktknapp på dator. På mobil ligger kontakten i bokningsraden så att den inte täcker "Boka". */
const FloatingBookButton = () => {
  const lang = useLang();

  return (
    <button
      type="button"
      onClick={() => openChat(lang)}
      aria-label={LABELS[lang]}
      className="hidden md:inline-flex fixed bottom-6 right-6 z-[60] items-center gap-2 bg-card/95 backdrop-blur border border-border text-foreground text-sm font-medium px-4 py-2.5 rounded-full shadow-lg hover:bg-card transition-colors"
    >
      <MessageCircle size={16} className="text-primary" aria-hidden="true" />
      {LABELS[lang]}
    </button>
  );
};

export default FloatingBookButton;
