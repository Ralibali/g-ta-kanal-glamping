import { MessageCircle } from "lucide-react";
import { t, useLang } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";

export default function FloatingBookButton({ compact = false }: { compact?: boolean }) {
  const lang = useLang();
  const label = t(lang, "Kontakta oss", "Contact us", "Kontakt aufnehmen");
  const openChat = () => {
    trackEvent("Contact Click", { product_category: "contact", source: "floating_button", language: lang });
    window.dispatchEvent(new CustomEvent("open-chat"));
  };

  return (
    <button
      type="button"
      onClick={openChat}
      aria-label={label}
      className={compact
        ? "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-current/30"
        : "fixed bottom-6 right-6 z-40 hidden min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground shadow-md md:inline-flex"}
    >
      <MessageCircle size={18} aria-hidden="true" />
      {!compact && label}
    </button>
  );
}
