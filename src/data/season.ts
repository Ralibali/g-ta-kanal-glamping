import type { Lang } from "@/i18n/LanguageContext";

// StayBoost, Bergs Slussar, "2027 års pris" and "Vinterstängt".
// These are stay dates (inclusive nights). StayBoost checks live availability.
export const season = {
  firstNight: "2027-05-31",
  lastNight: "2027-09-29",
  adultRates: [995, 1995, 2895, 3495],
  child: 329,
  pet: 499,
  earlyArrival: 400,
  lateDeparture: 400,
  protection: 399,
} as const;

const locales = { sv: "sv-SE", en: "en-GB", de: "de-DE" };
export function money(amount: number, lang: Lang = "sv") {
  const price = new Intl.NumberFormat(locales[lang]).format(amount);
  return lang === "en" ? `SEK\u00a0${price}` : `${price}\u00a0${lang === "sv" ? "kr" : "SEK"}`;
}

export function stayDate(iso: string, lang: Lang = "sv") {
  return new Intl.DateTimeFormat(locales[lang], {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(iso));
}

export function nightlyPrices(lang: Lang = "sv") {
  const one = money(season.adultRates[0], lang);
  const two = money(season.adultRates[1], lang);
  return {
    sv: `En natt för en vuxen kostar ${one} och för två vuxna ${two}.`,
    en: `One night costs ${one} for one adult or ${two} for two adults.`,
    de: `Eine Nacht kostet ${one} für einen Erwachsenen oder ${two} für zwei Erwachsene.`,
  }[lang];
}
