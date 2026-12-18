import { season } from "@/data/season";
import type { Lang } from "@/i18n/LanguageContext";
import { STAYBOOST_ORIGIN, stayboostBookingUrl } from "./booking-provider";

export interface RequestDates {
  checkin: string;
  checkout: string;
  adults: number;
}
const day = 86400000;
export const nextDay = (iso: string) => new Date(Date.parse(iso) + day).toISOString().slice(0, 10);
export const lastCheckout = nextDay(season.lastNight);
const validDay = (s: unknown): s is string =>
  typeof s === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;

function nights({ checkin, checkout }: RequestDates) {
  return (Date.parse(checkout) - Date.parse(checkin)) / day;
}
export function inSeason(q: RequestDates) {
  return (
    validDay(q.checkin) &&
    validDay(q.checkout) &&
    q.checkin >= season.firstNight &&
    q.checkout <= lastCheckout &&
    nights(q) > 0 &&
    nights(q) <= 30 &&
    Number.isInteger(q.adults) &&
    q.adults >= 1 &&
    q.adults <= 4
  );
}

export async function searchReception(slug: string, q: RequestDates, lang: Lang, signal: AbortSignal) {
  if (!inSeason(q)) throw new Error("invalid dates");
  const url = new URL("/api/stays", STAYBOOST_ORIGIN);
  url.search = new URLSearchParams({
    slug,
    checkin: q.checkin,
    checkout: q.checkout,
    adults: String(q.adults),
  }).toString();
  const response = await fetch(url, {
    signal,
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
  });
  if (!response.ok) throw new Error("service unavailable");
  const data = await response.json();
  if (
    data?.currency !== "SEK" ||
    data.adults !== q.adults ||
    !Array.isArray(data.exact) ||
    !Array.isArray(data.nearby) ||
    !Number.isFinite(Date.parse(data.checkedAt))
  )
    throw new Error("invalid offer");
  const alternative = !data.exact.length;
  const rows: unknown[] = alternative ? data.nearby : data.exact;
  const offers = rows.flatMap((row) => {
    const { unitId, name, checkin, checkout, total } = (row ?? {}) as Record<string, unknown>;
    if (
      typeof unitId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(unitId) ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 120 ||
      typeof total !== "number" ||
      !Number.isFinite(total) ||
      total < 0 ||
      !validDay(checkin) ||
      !validDay(checkout)
    )
      throw new Error("invalid stay");
    const stay = { checkin, checkout, adults: q.adults };
    if (
      nights(stay) !== nights(q) ||
      alternative === (checkin === q.checkin) ||
      Math.abs(Date.parse(checkin) - Date.parse(q.checkin)) > 14 * day
    )
      throw new Error("mismatched dates");
    // Nearby stays may straddle our seasonal closure. Keep valid alternatives.
    if (!inSeason(stay)) return [];
    // Use the configured property only. The guest reviews current availability again at checkout.
    const link = new URL(stayboostBookingUrl(slug, lang, false, undefined, unitId));
    link.searchParams.set("stay", "1");
    link.searchParams.set("checkin", checkin);
    link.searchParams.set("checkout", checkout);
    link.searchParams.set("adults", String(q.adults));
    return [{ name, checkin, checkout, total, href: link.href }];
  });
  return { alternative, offers: offers.slice(0, 3) };
}
