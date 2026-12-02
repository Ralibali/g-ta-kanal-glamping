import type { BookingEvent } from "@/lib/booking-provider";

/**
 * Central Plausible analytics helper.
 *
 * Rules:
 *  - Plausible script (index.html, `pa-*.js`) auto-tracks pageviews for SPA
 *    navigations. Do NOT fire manual pageview events here.
 *  - Never send PII (name, email, phone, booking number, free text, unique IDs,
 *    date combinations that identify a guest). Only low-cardinality props below.
 *  - Skip tracking on internal/staff surfaces (admin, cleaning, breakfast,
 *    employee, chat).
 */

type PlausibleFn = (
  event: string,
  options?: { props?: Record<string, string | number | boolean> },
) => void;

declare global {
  interface Window {
    analyticsEvent?: PlausibleFn & { q?: unknown[] };
  }
}

export type AnalyticsEvent =
  | "Booking Search"
  | "Booking Started"
  | "Booking Add-on Selected"
  | "Booking Checkout Started"
  | "Booking Completed"
  | "Add-on Checkout Started"
  | "Add-on Purchased"
  | "Contact Click";

/** Allow-list of low-cardinality property keys. Anything else is dropped. */
const ALLOWED_KEYS = new Set([
  "language",
  "product_category",
  "payment_method",
  "source",
  "result",
  "addon",
  "addons",
  "value",
  "currency",
]);

/** Paths where tracking must be suppressed (staff / internal tools). */
const BLOCKED_PREFIXES = [
  "/admin",
  "/stad",
  "/cleaning",
  "/frukost",
  "/breakfast",
  "/jobb",
  "/chat",
];

const isBlockedPath = (path: string) =>
  BLOCKED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));

const sanitizeProps = (
  props?: Record<string, unknown>,
): Record<string, string | number> | undefined => {
  if (!props) return undefined;
  const clean: Record<string, string | number> = {};
  for (const [key, raw] of Object.entries(props)) {
    if (!ALLOWED_KEYS.has(key)) continue;
    if (raw == null) continue;
    // A booking's total stays a number, so GA4 can add it up.
    if (key === "value") {
      if (typeof raw === "number" && Number.isFinite(raw) && raw >= 0) clean[key] = raw;
      continue;
    }
    const value = String(raw).trim();
    // Guard against high-cardinality / PII: length + basic pattern.
    if (!value || value.length > 40) continue;
    if (/[@]/.test(value)) continue; // never send anything email-shaped
    clean[key] = value;
  }
  return Object.keys(clean).length ? clean : undefined;
};

export interface TrackOptions {
  language?: "sv" | "en" | string;
  product_category?: "booking" | "addon" | "contact" | string;
  payment_method?: "stripe" | "swish" | "manual" | string;
  source?: string;
  /** Booking Search: "available" when at least one tent is free, else "full". */
  result?: "available" | "full";
  /** The operator's name for an extra, such as "Sen utcheckning". */
  addon?: string;
  /** How many extras the guest takes to payment, as text: "0", "1" … */
  addons?: string;
  /** Booking Completed: the amount paid, with its currency. */
  value?: number;
  currency?: "SEK";
}

export function trackEvent(event: AnalyticsEvent, options?: TrackOptions): void {
  if (typeof window === "undefined") return;
  try {
    if (isBlockedPath(window.location.pathname)) return;
    const fn = window.analyticsEvent;
    if (typeof fn !== "function") return;
    const props = sanitizeProps(options as Record<string, unknown> | undefined);
    fn(event, props ? { props } : undefined);
  } catch {
    // Analytics must never break the app.
  }
}

/**
 * Counts the booking steps that happen inside the StayBoost frame. Together they
 * show how many visitors see free tents, add an extra, go on to payment and pay.
 */
export function trackBookingStep(event: BookingEvent, language: string): void {
  const common = { language, source: "stayboost" };
  if (event.name === "tents_shown") {
    trackEvent("Booking Search", { ...common, product_category: "booking", result: event.available > 0 ? "available" : "full" });
  } else if (event.name === "extra_added") {
    trackEvent("Booking Add-on Selected", { ...common, product_category: "addon", addon: event.extra });
  } else if (event.name === "checkout_started") {
    trackEvent("Booking Checkout Started", { ...common, product_category: "booking", payment_method: "stripe", addons: String(event.extras) });
  } else {
    trackEvent("Booking Completed", { ...common, product_category: "booking", payment_method: "stripe", addons: String(event.extras), value: event.total, currency: "SEK" });
  }
}
