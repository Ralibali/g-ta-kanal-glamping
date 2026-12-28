import { tents } from "@/data/tents";
import { ExternalLink } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useHydrated } from "@/hooks/useHydrated";
import { useLang, t } from "@/i18n/LanguageContext";
import { trackBookingStep } from "@/lib/analytics";
import {
  allowedCheckoutUrl,
  BOOKING_CONTACT,
  bookingBar,
  bookingConfig,
  bookingEvent,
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
  // Only the frame can check the saved booking and resume an unpaid checkout.
  const location = useLocation();
  const clientParameters = useHydrated();
  const search = new URLSearchParams(location.search);
  const payment = search.get("payment");
  const preferred = tents.find(tent => String(tent.number) === search.get("talt"))?.unitId;
  // Keep the frame mounted when another tent is picked so its dates and party survive.
  const initialUnit = useRef(preferred);
  const calendar = useRef<HTMLDivElement>(null);
  const paymentReturn = clientParameters && (payment === "paid" || payment === "cancelled") ? payment : undefined;
  const bookingLink = location.pathname.endsWith("/boka") || (clientParameters && (
    payment !== null || preferred !== undefined || location.hash === "#boka" || location.hash === "#bokningskalender"
  ));
  const frame = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [height, setHeight] = useState(INITIAL_FRAME_HEIGHT);
  // The booking's total and next step, kept at the bottom of a phone screen.
  const [bar, setBar] = useState<BookingBar | null>(null);
  const [frameInView, setFrameInView] = useState(false);
  // The homepage shows first. StayBoost loads when the guest starts to scroll,
  // tap or type, or when the calendar is close to the screen.
  const [wanted, setWanted] = useState(false);
  const load = bookingLink || wanted;

  useEffect(() => {
    if (load) return;
    const want = () => setWanted(true);
    const signals = ["scroll", "pointerdown", "touchstart", "keydown"] as const;
    signals.forEach(name => window.addEventListener(name, want, { passive: true }));
    let near: IntersectionObserver | undefined;
    if (window.IntersectionObserver) {
      near = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) want();
      }, { rootMargin: "600px 0px" });
      if (calendar.current) near.observe(calendar.current);
    } else {
      want();
    }
    return () => {
      signals.forEach(name => window.removeEventListener(name, want));
      near?.disconnect();
    };
  }, [load]);

  useEffect(() => {
    setStatus("loading");
    setHeight(INITIAL_FRAME_HEIGHT);
    setBar(null);
    let waiting = true;
    let timeout: number | undefined;
    let observer: IntersectionObserver | undefined;
    const startTimeout = () => {
      if (!waiting || timeout !== undefined) return;
      observer?.disconnect();
      timeout = window.setTimeout(() => setStatus("error"), 20000);
    };
    // A lazy iframe far down the homepage may not load until the guest scrolls.
    // Start its readiness deadline when they approach it or open a direct link.
    if (frame.current?.getAttribute("loading") === "lazy" && window.IntersectionObserver) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) startTimeout();
      }, { rootMargin: "600px 0px" });
      observer.observe(frame.current);
    } else {
      startTimeout();
    }
    let viewportRequest = 0;
    const sendViewport = () => {
      viewportRequest = 0;
      const element = frame.current;
      const target = element?.contentWindow;
      if (!element || !target) return;
      const rect = element.getBoundingClientRect();
      const area = visibleFrameArea(rect, window.innerHeight);
      setFrameInView(frameFillsScreen(area, window.innerHeight));
      if (area) {
        const width = Math.floor(rect.width);
        // Keep the original payload while the iframe is hidden or not yet measured.
        const size = Number.isFinite(width) && width > 0 ? { width } : {};
        target.postMessage({ type: "stayboost:viewport", ...area, ...size }, STAYBOOST_ORIGIN);
      }
    };
    const scheduleViewport = () => {
      if (!viewportRequest) viewportRequest = window.requestAnimationFrame(sendViewport);
    };
    const receive = (event: MessageEvent) => {
      if (event.origin !== STAYBOOST_ORIGIN || !frame.current?.contentWindow || event.source !== frame.current.contentWindow) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "stayboost:ready" || data.type === "stayboost:error") {
        waiting = false;
        observer?.disconnect();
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
      if (data.type === "stayboost:event") {
        const step = bookingEvent(data);
        if (step) trackBookingStep(step, lang);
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
      waiting = false;
      observer?.disconnect();
      window.clearTimeout(timeout);
      if (viewportRequest) window.cancelAnimationFrame(viewportRequest);
      window.removeEventListener("message", receive);
      window.removeEventListener("scroll", scheduleViewport);
      window.removeEventListener("resize", scheduleViewport);
    };
  }, [slug, lang, paymentReturn, attempt]);

  useEffect(() => {
    if (location.hash === "#bokningskalender") calendar.current?.scrollIntoView({ block: "start" });
  }, [location.key, location.hash]);

  useEffect(() => {
    if (status === "ready" && !payment && preferred && location.hash === "#bokningskalender") {
      frame.current?.contentWindow?.postMessage({ type: "stayboost:prefer-unit", unit: preferred }, STAYBOOST_ORIGIN);
    }
  }, [preferred, status, payment, location.key, location.hash]);

  // The browser looks for #boka before the page has drawn it, so back from
  // Stripe the page would open at the top, far from the booking.
  useEffect(() => {
    if (payment !== "paid" && payment !== "cancelled") return;
    (frame.current?.closest("#boka") ?? frame.current)?.scrollIntoView({ block: "start" });
  }, [payment]);

  return <div id="bokningskalender" ref={calendar} className="scroll-mt-20 rounded-2xl border border-[#d9d9cc] bg-[#f3f0e8] text-[#173d2e]">
    <div aria-live="polite">
      {status === "loading" && <p role="status" className="p-4 text-center text-muted-foreground">{t(lang, "Laddar bokningen…", "Loading booking…", "Buchung wird geladen…")}</p>}
      {status === "error" && <><BookingHelp /><div className="pb-4 text-center"><button type="button" onClick={() => { initialUnit.current = preferred; setAttempt(value => value + 1); }} className="underline text-foreground">{t(lang, "Försök igen", "Try again", "Erneut versuchen")}</button></div></>}
    </div>
    <iframe
      key={`${slug}-${lang}-${paymentReturn}-${attempt}`}
      ref={frame}
      src={load ? stayboostBookingUrl(slug, lang, true, paymentReturn, clientParameters ? initialUnit.current : undefined) : undefined}
      title={t(lang, "Boka Bergs Slussar Glamping", "Book Bergs Slussar Glamping", "Bergs Slussar Glamping buchen")}
      className={`${status === "error" ? "hidden" : "block"} w-full rounded-t-2xl border-0`}
      loading={bookingLink ? "eager" : "lazy"}
      style={{ height }}
      hidden={status === "error"}
      referrerPolicy="strict-origin-when-cross-origin"
      // Lets the guest copy the Swish number, payment reference and guest link.
      allow="clipboard-write"
      onError={() => setStatus("error")}
    />
    <p className="border-t border-[#d9d9cc] px-4 py-2 text-center text-sm"><a href={stayboostBookingUrl(slug, lang, false, undefined, clientParameters ? preferred : undefined)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"><ExternalLink size={14} aria-hidden="true" />{t(lang, "Öppna bokningen i ett eget fönster", "Open booking in a separate window", "Buchung in einem eigenen Fenster öffnen")}</a></p>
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
            className="min-h-12 max-w-[65%] break-words rounded-full bg-[#173D2E] px-5 text-[15px] font-semibold text-white"
          >
            {bar.action}
          </button>
        </div>
      </div>
    )}
  </div>;
}

function BookingForm() {
  if (bookingConfig.provider === "unavailable") return <BookingHelp />;
  return <StayboostFrame slug={bookingConfig.slug} />;
}

export default function BookingWidget() {
  const lang = useLang();
  return <><BookingForm /><noscript><p className="p-4 text-center">
    {t(lang, "För bokningshjälp utan JavaScript, mejla värden.", "For booking help without JavaScript, email the host.", "Für eine Buchung ohne JavaScript schreiben Sie uns eine E-Mail.")}{" "}
    <a className="underline" href={`mailto:${BOOKING_CONTACT}`}>{BOOKING_CONTACT}</a>
  </p></noscript></>;
}
