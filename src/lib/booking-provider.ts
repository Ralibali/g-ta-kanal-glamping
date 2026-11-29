import type { Lang } from "@/i18n/LanguageContext";

export const STAYBOOST_ORIGIN = "https://stayboost.se";
// The property's public booking identifier in StayBoost.
export const STAYBOOST_PROPERTY_SLUG = "anlaggning-c96440";
export const BOOKING_CONTACT = "info@auroramedia.se";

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

export function stayboostBookingUrl(slug: string, lang: Lang, embedded = true) {
  const url = new URL(`/boka/${encodeURIComponent(slug)}`, STAYBOOST_ORIGIN);
  url.searchParams.set("lang", lang);
  if (embedded) url.searchParams.set("embed", "goglamping");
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
