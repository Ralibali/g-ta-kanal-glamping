import type { Lang } from "@/i18n/LanguageContext";

export const STAYBOOST_ORIGIN = "https://stayboost.se";
// The property's public booking identifier in StayBoost.
export const STAYBOOST_PROPERTY_SLUG = "anlaggning-c96440";
export const BOOKING_CONTACT = "hej@goglampingsweden.se";

// Bounds for the frame height StayBoost reports. A malfunctioning layout can
// neither collapse the booking form nor grow it without limit.
export const FRAME_MIN_HEIGHT = 480;
export const FRAME_MAX_HEIGHT = 12000;

export type BookingConfig =
  | { provider: "stayboost"; slug: string }
  | { provider: "unavailable" };

// StayBoost is the only booking system. An optional build-time slug must be a
// plain slug; anything else shows the contact fallback instead of a wrong form.
export function resolveBookingConfig(slug?: string): BookingConfig {
  const value = slug?.trim() || STAYBOOST_PROPERTY_SLUG;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    ? { provider: "stayboost", slug: value }
    : { provider: "unavailable" };
}

export const bookingConfig = resolveBookingConfig(import.meta.env.VITE_STAYBOOST_PROPERTY_SLUG);

/**
 * The booking form. Framed, it asks Stripe to send a paying guest back to this
 * page (`returnTo`); the page then opens the frame with `payment: "paid"`, and
 * the frame shows the booking and reports it once the payment is in.
 */
export function stayboostBookingUrl(slug: string, lang: Lang, embedded = true, payment?: "paid", unitId?: string) {
  const url = new URL(`/boka/${encodeURIComponent(slug)}`, STAYBOOST_ORIGIN);
  url.searchParams.set("lang", lang);
  if (embedded) {
    url.searchParams.set("embed", "goglamping");
    url.searchParams.set("returnTo", "goglamping");
    if (payment) url.searchParams.set("payment", payment);
  }
  if (unitId && !payment) url.searchParams.set("unit", unitId);
  return url.href;
}

const STAYBOOST_BOOKING_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The owner's booking list in StayBoost. */
export const STAYBOOST_ADMIN_BOOKINGS_URL = `${STAYBOOST_ORIGIN}/app/bokningar`;

/**
 * Where "Hantera" opens a booking synced from StayBoost: that booking, opened
 * in StayBoost's booking list. A legacy Sirvoy booking with several tents
 * opens its first stay; the other tents are listed right next to it. Null for
 * rows without a StayBoost link.
 */
export function stayboostManageUrl(raw: unknown): string | null {
  const link =
    raw && typeof raw === "object" ? (raw as { stayboost?: { ids?: unknown } }).stayboost : null;
  const ids = Array.isArray(link?.ids) ? link.ids : [];
  for (const id of ids) {
    const url = stayboostBookingAdminUrl(id);
    if (url) return url;
  }
  return null;
}

/** One StayBoost booking, by its id, opened in StayBoost's booking list. */
export function stayboostBookingAdminUrl(id: unknown): string | null {
  if (typeof id !== "string" || !STAYBOOST_BOOKING_ID.test(id)) return null;
  const url = new URL(STAYBOOST_ADMIN_BOOKINGS_URL);
  url.searchParams.set("booking", id.toLowerCase());
  return url.href;
}

/** StayBoost's form for a phone or drop-in booking, opened straight away. */
export function stayboostNewBookingUrl(): string {
  const url = new URL(STAYBOOST_ADMIN_BOOKINGS_URL);
  url.searchParams.set("create", "true");
  return url.href;
}

export function allowedCheckoutUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.origin === "https://checkout.stripe.com" && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

/** Whole pixels within the frame bounds, or null for an unusable report. */
export function frameHeight(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return Math.min(FRAME_MAX_HEIGHT, Math.max(FRAME_MIN_HEIGHT, Math.ceil(value)));
}

/** A scroll request is an offset inside the frame; it can never exceed the frame. */
export function frameScrollOffset(value: unknown, height: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return Math.min(Math.round(value), height);
}

/**
 * The part of the frame that is visible in the browser window. `top` is how far
 * the frame's top edge is scrolled above the window; `height` is the visible
 * height. Null when the frame is completely outside the window.
 */
export function visibleFrameArea(
  rect: { top: number; bottom: number },
  windowHeight: number,
): { top: number; height: number } | null {
  const visible = Math.min(windowHeight, rect.bottom) - Math.max(0, rect.top);
  if (!Number.isFinite(visible) || visible <= 0) return null;
  return { top: Math.round(Math.max(0, -rect.top)), height: Math.round(visible) };
}

/** The total and next step StayBoost asks to show at the bottom of a phone screen. */
export type BookingBar = { label: string; total: string; action: string };

const barText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= 120;

/** Short plain texts only; anything else hides the bar. */
export function bookingBar(value: unknown): BookingBar | null {
  if (!value || typeof value !== "object") return null;
  const { label, total, action } = value as Record<string, unknown>;
  return barText(label) && barText(total) && barText(action) ? { label, total, action } : null;
}

/** The bar belongs to the form, so it shows only while the form fills much of the screen. */
export function frameFillsScreen(area: { height: number } | null, windowHeight: number): boolean {
  return Boolean(area && area.height >= windowHeight * 0.4);
}

/** A booking step StayBoost reports for the page's own analytics. No guest data. */
export type BookingEvent =
  | { name: "tents_shown"; available: number }
  | { name: "extra_added"; extra: string }
  | { name: "checkout_started"; extras: number }
  | { name: "booking_paid"; extras: number; total: number };

const smallCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 50;

// A booking's total in kronor.
const amount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 1_000_000;

// Names of extras are the operator's own words: letters, digits and a few signs.
const extraName = (value: unknown): value is string =>
  typeof value === "string" && /^[\p{L}\p{N} .,()+-]{1,40}$/u.test(value.trim());

/** Known steps with plain values only; anything else is ignored. */
export function bookingEvent(value: unknown): BookingEvent | null {
  if (!value || typeof value !== "object") return null;
  const { name, available, extra, extras, total } = value as Record<string, unknown>;
  if (name === "tents_shown" && smallCount(available)) return { name, available };
  if (name === "extra_added" && extraName(extra)) return { name, extra: extra.trim() };
  if (name === "checkout_started" && smallCount(extras)) return { name, extras };
  if (name === "booking_paid" && smallCount(extras) && amount(total)) return { name, extras, total };
  return null;
}
