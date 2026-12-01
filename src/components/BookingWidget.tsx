import { ArrowRight, CalendarDays, ExternalLink } from "lucide-react";
import tentPhoto from "@/assets/glamping-exterior-deck-720.webp";
import { useEffect, useRef, useState } from "react";
import { useLang, t } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import {
  allowedCheckoutUrl,
  BOOKING_CONTACT,
  bookingBar,
  bookingConfig,
  frameFillsScreen,
  frameHeight,
  frameScrollOffset,
  STAYBOOST_ORIGIN,
  stayboostBookingUrl,
  visibleFrameArea,
  type BookingBar,
} from "@/lib/booking-provider";

// Before StayBoost reports its content height the frame keeps the previous fixed
// height, so an older StayBoost build still works with an inner scroll bar.
const INITIAL_FRAME_HEIGHT = 1100;
// Keeps a requested scroll position clear of the fixed navigation bar.
const NAV_OFFSET = 88;

function BookingHelp() {
  const lang = useLang();
  return <p className="p-6 text-center text-foreground" role="status">
    {t(lang, "Bokningen är tillfälligt otillgänglig. Kontakta oss så hjälper vi dig.", "Booking is temporarily unavailable. Please contact us for help.", "Die Buchung ist vorübergehend nicht verfügbar. Bitte kontaktieren Sie uns.")}{" "}
    <a href={`mailto:${BOOKING_CONTACT}`} className="underline">{BOOKING_CONTACT}</a>
  </p>;
}

function StayboostFrame({ slug }: { slug: string }) {
  const lang = useLang();
  const frame = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [height, setHeight] = useState(INITIAL_FRAME_HEIGHT);
  // The booking's total and next step, kept at the bottom of a phone screen.
  const [bar, setBar] = useState<BookingBar | null>(null);
  const [frameInView, setFrameInView] = useState(false);

  useEffect(() => {
    setStatus("loading");
    setHeight(INITIAL_FRAME_HEIGHT);
    setBar(null);
    const timeout = window.setTimeout(() => setStatus("error"), 20000);
    let viewportRequest = 0;
    const sendViewport = () => {
      viewportRequest = 0;
      const element = frame.current;
      const target = element?.contentWindow;
      if (!element || !target) return;
      const area = visibleFrameArea(element.getBoundingClientRect(), window.innerHeight);
      setFrameInView(frameFillsScreen(area, window.innerHeight));
      if (area) target.postMessage({ type: "stayboost:viewport", ...area }, STAYBOOST_ORIGIN);
    };
    const scheduleViewport = () => {
      if (!viewportRequest) viewportRequest = window.requestAnimationFrame(sendViewport);
    };
    const receive = (event: MessageEvent) => {
      if (event.origin !== STAYBOOST_ORIGIN || !frame.current?.contentWindow || event.source !== frame.current.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "stayboost:ready" || data.type === "stayboost:error") {
        window.clearTimeout(timeout);
        setStatus(data.type === "stayboost:ready" ? "ready" : "error");
        scheduleViewport();
      }
      if (data.type === "stayboost:resize") {
        const next = frameHeight(data.height);
        if (next) {
          setHeight(next);
          scheduleViewport();
        }
      }
      if (data.type === "stayboost:scroll") {
        const element = frame.current;
        const offset = element ? frameScrollOffset(data.top, element.getBoundingClientRect().height) : null;
        if (element && offset !== null) {
          const top = element.getBoundingClientRect().top + window.scrollY + offset - NAV_OFFSET;
          window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
      }
      if (data.type === "stayboost:bar") setBar(bookingBar(data.bar));
      if (data.type === "stayboost:checkout") {
        const url = allowedCheckoutUrl(data.url);
        if (url) window.location.assign(url);
      }
    };
    window.addEventListener("message", receive);
    window.addEventListener("scroll", scheduleViewport, { passive: true });
    window.addEventListener("resize", scheduleViewport);
    return () => {
      window.clearTimeout(timeout);
      if (viewportRequest) window.cancelAnimationFrame(viewportRequest);
      window.removeEventListener("message", receive);
      window.removeEventListener("scroll", scheduleViewport);
      window.removeEventListener("resize", scheduleViewport);
    };
  }, [slug, lang, attempt]);

  return <div className="rounded-2xl border border-[#d9d9cc] bg-[#f3f0e8] text-[#173d2e]">
    <div aria-live="polite">
      {status === "loading" && <p role="status" className="p-4 text-center text-muted-foreground">{t(lang, "Laddar bokningen…", "Loading booking…", "Buchung wird geladen…")}</p>}
      {status === "error" && <><BookingHelp /><div className="pb-4 text-center"><button type="button" onClick={() => setAttempt(value => value + 1)} className="underline text-foreground">{t(lang, "Försök igen", "Try again", "Erneut versuchen")}</button></div></>}
    </div>
    <iframe
      key={`${slug}-${lang}-${attempt}`}
      ref={frame}
      src={stayboostBookingUrl(slug, lang)}
      title={t(lang, "Boka Bergs Slussar Glamping", "Book Bergs Slussar Glamping", "Bergs Slussar Glamping buchen")}
      className="block w-full rounded-t-2xl border-0"
      style={{ height }}
      hidden={status === "error"}
      referrerPolicy="strict-origin-when-cross-origin"
      // Lets the guest copy the Swish number, payment reference and guest link.
      allow="clipboard-write"
      onError={() => setStatus("error")}
    />
    <p className="border-t border-[#d9d9cc] px-4 py-2 text-center text-sm"><a href={stayboostBookingUrl(slug, lang, false)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"><ExternalLink size={14} aria-hidden="true" />{t(lang, "Öppna bokningen i ett eget fönster", "Open booking in a separate window", "Buchung in einem eigenen Fenster öffnen")}</a></p>
    {status === "ready" && bar && frameInView && (
      <div
        role="region"
        aria-label={t(lang, "Din bokning", "Your booking", "Ihre Buchung")}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 px-4 pt-3 shadow-[0_-12px_32px_rgba(23,35,29,0.08)] backdrop-blur-lg md:hidden"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-muted-foreground">{bar.label}</p>
            <p className="truncate text-lg font-bold tabular-nums text-foreground">{bar.total}</p>
          </div>
          <button
            type="button"
            onClick={() => frame.current?.contentWindow?.postMessage({ type: "stayboost:bar-action" }, STAYBOOST_ORIGIN)}
            className="min-h-12 shrink-0 rounded-full bg-[#173D2E] px-5 text-[15px] font-semibold text-white"
          >
            {bar.action}
          </button>
        </div>
      </div>
    )}
  </div>;
}

function StayboostWidget({ slug }: { slug: string }) {
  const lang = useLang();
  const [enabled, setEnabled] = useState(false);
  if (enabled) return <StayboostFrame slug={slug} />;
  return <div className="grid overflow-hidden rounded-[20px] border border-[#d7d7ca] bg-[#faf8f1] text-[#243027] md:grid-cols-[40%_1fr]">
    <img src={tentPhoto} alt={t(lang, "Tältets trädäck vid Göta kanal", "Tent deck by the Göta Canal", "Zeltterrasse am Göta-Kanal")} loading="lazy"
      className="h-36 w-full object-cover object-center sm:h-48 md:h-full md:min-h-64" />
    <div className="flex flex-col items-start justify-center gap-4 px-5 py-6 sm:px-8 md:py-9">
      <h3 className="flex items-center gap-3 font-serif text-2xl sm:text-3xl"><CalendarDays size={23} strokeWidth={1.5} aria-hidden="true" />{t(lang, "Välj dina datum", "Choose your dates", "Reisedaten wählen")}</h3>
      <button type="button" onClick={() => {
        trackEvent("Booking Started", { product_category: "booking", language: lang, source: "stayboost_widget" });
        setEnabled(true);
      }} className="inline-flex min-h-12 w-full items-center justify-between gap-4 rounded-full bg-[#284a39] px-6 text-sm font-semibold text-white hover:bg-[#193a2b] focus-visible:outline-offset-4 sm:w-auto">
        {t(lang, "Öppna bokningsformuläret", "Open booking form", "Buchungsformular öffnen")}<ArrowRight size={17} aria-hidden="true" />
      </button>
      <p className="max-w-lg text-xs leading-relaxed text-[#515e53]">{t(lang,
        "När du öppnar bokningen delas din IP-adress och webbläsarinformation med StayBoost.",
        "Opening the form shares your IP address and browser information with StayBoost.",
        "Beim Öffnen werden Ihre IP-Adresse und Browserinformationen an StayBoost übermittelt.")}{" "}
        <a href={(lang === "sv" ? "" : "/" + lang) + "/integritet"} className="underline underline-offset-2">{t(lang, "Läs vår integritetspolicy", "Read our privacy policy", "Datenschutzerklärung lesen")}</a>
      </p>
    </div>
  </div>;
}

function BookingForm() {
  if (bookingConfig.provider === "unavailable") return <BookingHelp />;
  return <StayboostWidget slug={bookingConfig.slug} />;
}

export default function BookingWidget() {
  const lang = useLang();
  return <><BookingForm /><noscript><p className="p-4 text-center">
    {t(lang, "För bokningshjälp utan JavaScript, mejla värden.", "For booking help without JavaScript, email the host.", "Für eine Buchung ohne JavaScript schreiben Sie uns eine E-Mail.")}{" "}
    <a className="underline" href={`mailto:${BOOKING_CONTACT}`}>{BOOKING_CONTACT}</a>
  </p></noscript></>;
}
