import { useEffect, useRef, useState } from "react";
import { CalendarCheck, ShieldCheck, Undo2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import { BOOKING_CONTACT } from "@/lib/booking-provider";
import { BUSINESS } from "@/config/business";

interface Props {
  formId?: string;
  className?: string;
}

const SCRIPT_SRC = "https://secured.sirvoy.com/widget/sirvoy.js";

const COPY = {
  sv: {
    title: "Se lediga datum och priser",
    lead: "Välj datum och antal gäster – priset för din vistelse visas direkt.",
    open: "Visa kalender och priser",
    perks: ["Direkt bekräftelse", "Säker betalning", `Kostnadsfri avbokning upp till ${BUSINESS.freeCancellationDays} dagar före ankomst`],
    privacy: "Bokningen sköts av vår bokningspartner Sirvoy. När du öppnar kalendern ansluter din webbläsare till Sirvoy, som då får din IP-adress och webbläsarinformation.",
    policy: "Integritetspolicy",
    loading: "Laddar bokningen…",
    errorTitle: "Bokningen kunde inte laddas",
    errorText: "Kontrollera din internetanslutning eller försök igen om en stund. Du kan också mejla oss på",
    retry: "Försök igen",
  },
  en: {
    title: "See available dates and prices",
    lead: "Choose dates and number of guests – the price for your stay is shown instantly.",
    open: "Show calendar and prices",
    perks: ["Instant confirmation", "Secure payment", `Free cancellation up to ${BUSINESS.freeCancellationDays} days before arrival`],
    privacy: "Bookings are handled by our booking partner Sirvoy. When you open the calendar, your browser connects to Sirvoy, which receives your IP address and browser information.",
    policy: "Privacy policy",
    loading: "Loading booking…",
    errorTitle: "The booking form could not be loaded",
    errorText: "Check your internet connection or try again shortly. You can also email us at",
    retry: "Try again",
  },
  de: {
    title: "Freie Termine und Preise ansehen",
    lead: "Wählen Sie Reisedaten und Gästezahl – der Preis für Ihren Aufenthalt wird sofort angezeigt.",
    open: "Kalender und Preise anzeigen",
    perks: ["Sofortige Bestätigung", "Sichere Zahlung", `Kostenlose Stornierung bis ${BUSINESS.freeCancellationDays} Tage vor Anreise`],
    privacy: "Die Buchung erfolgt über unseren Buchungspartner Sirvoy. Wenn Sie den Kalender öffnen, verbindet sich Ihr Browser mit Sirvoy, das Ihre IP-Adresse und Browserinformationen erhält.",
    policy: "Datenschutz",
    loading: "Buchung wird geladen…",
    errorTitle: "Die Buchung konnte nicht geladen werden",
    errorText: "Prüfen Sie Ihre Internetverbindung oder versuchen Sie es gleich noch einmal. Sie können uns auch schreiben:",
    retry: "Erneut versuchen",
  },
};

const PERK_ICONS = [CalendarCheck, ShieldCheck, Undo2];

const SirvoyBookingWidget = ({ formId = "9482eece181add59", className }: Props) => {
  const lang = useLang();
  const c = COPY[lang];
  const [enabled, setEnabled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    if (container.querySelector("script[data-sirvoy-injected]")) {
      setStatus("ready");
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = SCRIPT_SRC;
    script.setAttribute("data-form-id", formId);
    script.setAttribute("data-sirvoy-injected", "true");

    const readyTimer = window.setTimeout(() => setStatus("ready"), 600);
    script.onerror = () => {
      window.clearTimeout(readyTimer);
      setStatus("error");
    };
    container.appendChild(script);

    return () => {
      window.clearTimeout(readyTimer);
      if (container) container.innerHTML = "";
    };
  }, [formId, enabled]);

  const open = () => {
    trackEvent("Booking Started", { product_category: "booking", language: lang, source: "sirvoy_widget" });
    setEnabled(true);
  };

  if (!enabled) {
    return (
      <div className={className}>
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-5 rounded-xl p-2 py-6 md:p-6 text-center">
          <div>
            <p className="font-serif text-2xl md:text-3xl text-foreground mb-2">{c.title}</p>
            <p className="text-muted-foreground max-w-md mx-auto">{c.lead}</p>
          </div>
          <button
            type="button"
            onClick={open}
            data-track="open_booking_calendar"
            className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-foreground px-6 md:px-8 py-4 text-base md:text-lg font-semibold shadow-lg whitespace-nowrap transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <CalendarCheck size={20} aria-hidden="true" />
            {c.open}
          </button>
          <ul className="flex flex-col sm:flex-row flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-foreground/80">
            {c.perks.map((perk, index) => {
              const Icon = PERK_ICONS[index];
              return (
                <li key={perk} className="inline-flex items-center gap-1.5">
                  <Icon size={15} className="text-primary" aria-hidden="true" />
                  {perk}
                </li>
              );
            })}
          </ul>
          <p className="max-w-md text-xs text-muted-foreground leading-relaxed">
            {c.privacy}{" "}
            <a href="/integritet" className="underline">
              {c.policy}
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div ref={containerRef} className="w-full min-h-[420px] relative" aria-live="polite">
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center text-[#5e6b5a]">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 rounded-full border-2 border-[#617457]/30 border-t-[#617457] animate-spin" />
              <p className="text-sm font-sans">{c.loading}</p>
            </div>
          </div>
        )}
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <div className="text-center max-w-md">
              <p className="font-serif text-xl text-[#243027] mb-2">{c.errorTitle}</p>
              <p className="text-sm text-[#5e6b5a] mb-4">
                {c.errorText}{" "}
                <a href={`mailto:${BOOKING_CONTACT}`} className="underline text-[#617457]">
                  {BOOKING_CONTACT}
                </a>
                .
              </p>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center rounded-full bg-[#617457] text-[#FFFDF8] px-6 py-3 text-sm font-sans font-medium hover:bg-[#4f5f47] transition-colors"
              >
                {c.retry}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SirvoyBookingWidget;
