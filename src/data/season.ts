import type { Lang } from "@/i18n/LanguageContext";

// StayBoost, Bergs Slussar, "2027 års pris" and "Vinterstängt".
// These are stay dates (inclusive nights). StayBoost checks live availability.
export const season = {
  firstNight: "2027-05-31",
  lastNight: "2027-09-29",
  // Vardagar. Lägsta pris för säsongen.
  adultRates: [995, 1995, 2895, 3495],
  // Fredag- och lördagsnätter.
  weekendRates: [1495, 2295, 3195, 3795],
  // Nätterna i eventNights, även när de infaller på en helg.
  eventRates: [2195, 2695, 3595, 4195],
  eventNights: [
    ["2027-06-17", "2027-06-19"],
    ["2027-06-25", "2027-06-26"],
    ["2027-07-21", "2027-07-24"],
    ["2027-08-27", "2027-08-28"],
    ["2027-09-03", "2027-09-04"],
    ["2027-09-10", "2027-09-11"],
  ],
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
    sv: `En natt kostar från ${one} för en vuxen och från ${two} för två vuxna.`,
    en: `One night costs from ${one} for one adult or from ${two} for two adults.`,
    de: `Eine Nacht kostet ab ${one} für einen Erwachsenen oder ab ${two} für zwei Erwachsene.`,
  }[lang];
}

/** Eventnätter som läsbar lista, till exempel "17–19 juni". */
export function eventNightList(lang: Lang = "sv") {
  const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locales[lang], { ...options, timeZone: "UTC" }).format(new Date(iso));
  return season.eventNights.map(([from, to]) => {
    const days = `${Number(from.slice(8))}${lang === "de" ? "." : ""}–${Number(to.slice(8))}${lang === "de" ? "." : ""}`;
    return `${days} ${part(to, { month: "long" })}`;
  }).join(", ");
}
