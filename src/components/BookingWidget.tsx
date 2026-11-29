import { useEffect, useRef, useState } from "react";
import { useLang, t } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";
import {
  allowedCheckoutUrl,
  BOOKING_CONTACT,
  bookingConfig,
  frameHeight,
  frameScrollOffset,
  STAYBOOST_ORIGIN,
  stayboostBookingUrl,
  visibleFrameArea,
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

  useEffect(() => {
    setStatus("loading");
    setHeight(INITIAL_FRAME_HEIGHT);
    const timeout = window.setTimeout(() => setStatus("error"), 20000);
    let viewportRequest = 0;
    const sendViewport = () => {
      viewportRequest = 0;
      const element = frame.current;
      const target = element?.contentWindow;
      if (!element || !target) return;
      const area = visibleFrameArea(element.getBoundingClientRect(), window.innerHeight);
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

  return <div className="bg-card rounded-2xl overflow-hidden">
    <div aria-live="polite">
      {status === "loading" && <p role="status" className="p-4 text-center text-muted-foreground">{t(lang, "Laddar bokningen…", "Loading booking…", "Buchung wird geladen…")}</p>}
      {status === "error" && <><BookingHelp /><div className="pb-4 text-center"><button type="button" onClick={() => setAttempt(value => value + 1)} className="underline text-foreground">{t(lang, "Försök igen", "Try again", "Erneut versuchen")}</button></div></>}
    </div>
    <iframe
      key={`${slug}-${lang}-${attempt}`}
      ref={frame}
      src={stayboostBookingUrl(slug, lang)}
      title={t(lang, "Boka Bergs Slussar Glamping", "Book Bergs Slussar Glamping", "Bergs Slussar Glamping buchen")}
      className="block w-full border-0"
      style={{ height }}
      hidden={status === "error"}
      referrerPolicy="strict-origin-when-cross-origin"
      // Lets the guest copy the Swish number, payment reference and guest link.
      allow="clipboard-write"
      onError={() => setStatus("error")}
    />
    <p className="p-4 text-center text-sm text-foreground"><a href={stayboostBookingUrl(slug, lang, false)} target="_blank" rel="noopener noreferrer" className="underline">{t(lang, "Öppna bokningen i ett eget fönster", "Open booking in a separate window", "Buchung in einem eigenen Fenster öffnen")}</a></p>
  </div>;
}

function StayboostWidget({ slug }: { slug: string }) {
  const lang = useLang();
  const [enabled, setEnabled] = useState(false);
  if (enabled) return <StayboostFrame slug={slug} />;
  return <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-xl border bg-card p-6 text-center text-foreground">
    <p className="max-w-md text-sm">{t(lang,
      "Bokningen hanteras av StayBoost. När du öppnar bokningsformuläret ansluter din webbläsare till StayBoost, som får din IP-adress och webbläsarinformation.",
      "Booking is handled by StayBoost. Opening the booking form connects your browser to StayBoost, which receives your IP address and browser information.",
      "Die Buchung erfolgt über StayBoost. Wenn Sie das Buchungsformular öffnen, verbindet sich Ihr Browser mit StayBoost und übermittelt Ihre IP-Adresse und Browserinformationen.",
    )}</p>
    <a href="/integritet" className="text-sm underline">{t(lang, "Läs vår integritetspolicy", "Read our privacy policy", "Unsere Datenschutzerklärung lesen")}</a>
    <button
      type="button"
      onClick={() => {
        trackEvent("Booking Started", { product_category: "booking", language: lang, source: "stayboost_widget" });
        setEnabled(true);
      }}
      className="rounded-full bg-[#617457] px-6 py-3 text-sm font-medium text-white"
    >{t(lang, "Öppna bokningsformuläret", "Open booking form", "Buchungsformular öffnen")}</button>
  </div>;
}

export default function BookingWidget() {
  if (bookingConfig.provider === "unavailable") return <BookingHelp />;
  return <StayboostWidget slug={bookingConfig.slug} />;
}
