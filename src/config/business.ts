/**
 * En enda källa för fakta som visas på webbplatsen och i strukturerad data.
 * Ändra här – sidor, JSON-LD, förrenderad HTML och sitemap följer med.
 *
 * Uppgifterna är kontrollerade mot bokningsvillkoren och listningen på
 * book.gotakanal.se (november 2026). Värden markerade VERIFIERA behöver
 * ägarens bekräftelse innan de ändras.
 */
import type { Lang } from "@/i18n/LanguageContext";

export const SITE_URL = "https://goglampingsweden.se";

export const BUSINESS = {
  /** Namnet gästerna möter på sajten och i e-post. */
  name: "Bergs Slussar Glamping",
  /** Domän-/varumärkesnamn som används på bl.a. Visit Linköping. */
  brand: "Go Glamping Sweden",
  legalName: "Aurora Media AB",
  orgNumber: "559272-0220",
  email: "info@auroramedia.se",
  /** Signatur mot gäster: förnamn under Bergs Slussar Glamping. */
  hostFirstName: "Christoffer",
  address: {
    street: "Oscars slussar 2",
    postalCode: "590 77",
    locality: "Vreta Kloster",
    area: "Berg",
    region: "Östergötland",
    country: "SE",
  },
  geo: { latitude: 58.5357, longitude: 15.5012 },
  checkIn: "15:00",
  checkOut: "11:00",
  lateCheckout: { until: "12:00", priceSek: 399 },
  earlyCheckinPriceSek: 399,
  freeCancellationDays: 5,
  tentCount: 3,
  /** Kommande säsong som marknadsförs. */
  seasonYear: 2027,
  /** Säsongen löper maj–september. */
  seasonMonths: { sv: "maj–september", en: "May–September", de: "Mai–September" },
  /** Förra säsongen blev fullbokad (ägaruppgift sept 2026). */
  lastSeasonSoldOut: { year: 2026, value: true },
  /**
   * VERIFIERA: Lägsta pris per natt för säsong 2027.
   * null = sajten visar "pris för dina datum" i stället för en siffra.
   * Sätt t.ex. 1995 så visas "Från 1 995 kr/natt" överallt.
   */
  fromPricePerNightSek: null as number | null,
  /** VERIFIERA: snittbetyg på Google (ägaren satte 4,8 i mars 2026). */
  googleRating: 4.8,
  googleReviewsUrl:
    "https://www.google.com/maps/search/?api=1&query=Glamping%20i%20Bergs%20slussar%2C%20Vreta%20Kloster",
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=58.5357%2C15.5012",
  social: {
    instagram: "https://www.instagram.com/bergsslussar.glamping/",
    facebook: "https://www.facebook.com/goglampingsweden",
  },
  /** Externa listningar som bekräftar verksamheten (används i sameAs). */
  listings: [
    "https://book.gotakanal.se/en/accommodation/2196526/glamping-in-berg-camping-with-luxury-and-comforts/details",
    "https://visitlinkoping.se/en/boende/go-glamping-sweden",
  ],
  /** Göta kanalbolags besökscentrum vid Bergs slussar – öppnar sommaren 2027. */
  visitorCentreUrl: "https://www.gotakanal.se/en/besokscentrum",
} as const;

/**
 * Presentkort. Skapa Stripe Payment Links (Stripe Dashboard → Payment Links, en per belopp
 * eller en med "kunden väljer belopp") och klistra in adresserna nedan – då blir
 * köpknappen direktbetalning med kort/Swish. Tomt = beställning via chatt/e-post.
 */
export const GIFT_CARD: {
  paymentLinks: Partial<Record<"1000" | "2000" | "3000" | "custom", string>>;
  validityMonths: number;
  amountsSek: number[];
  minCustomSek: number;
  maxCustomSek: number;
} = {
  /**
   * Stripe Payment Links (live, produkt prod_ViHR3seItaTkzg "Presentkort – Bergs Slussar Glamping").
   * Kassan samlar in mottagarens namn, hälsning och ev. mottagarens e-post och skickar köparen till
   * /presentkort/tack. Ändra belopp/texter i Stripe och klistra in nya länkar här.
   */
  paymentLinks: {
    "1000": "https://buy.stripe.com/4gMfZh3186Lc6eE3bY0Fi0g",
    "2000": "https://buy.stripe.com/eVq7sLgRY2uWauU6oa0Fi0h",
    "3000": "https://buy.stripe.com/9B69AT9pwfhIgTieUG0Fi0i",
    custom: "https://buy.stripe.com/14A9AT3187Pg6eE7se0Fi0j",
  },
  /** VERIFIERA: giltighetstid i månader från köpdatum. */
  validityMonths: 12,
  amountsSek: [1000, 2000, 3000],
  /** Samma gränser som det valfria beloppet i Stripe (500–20 000 kr). */
  minCustomSek: 500,
  maxCustomSek: 20000,
};

export const formatSek = (value: number, lang: Lang = "sv") =>
  new Intl.NumberFormat(lang === "en" ? "en-GB" : lang === "de" ? "de-DE" : "sv-SE", {
    maximumFractionDigits: 0,
  }).format(value);

/** Kort prisrad: "Från 1 995 kr/natt" eller en ärlig fallback när priset inte är satt. */
export function fromPriceLabel(lang: Lang = "sv"): string {
  const price = BUSINESS.fromPricePerNightSek;
  if (price) {
    const formatted = formatSek(price, lang);
    if (lang === "en") return `From ${formatted} SEK/night`;
    if (lang === "de") return `Ab ${formatted} SEK/Nacht`;
    return `Från ${formatted} kr/natt`;
  }
  if (lang === "en") return "Prices for your dates shown instantly";
  if (lang === "de") return "Preise für Ihre Daten sofort sichtbar";
  return "Se pris för dina datum direkt";
}

export const fullAddress = () =>
  `${BUSINESS.address.street}, ${BUSINESS.address.postalCode} ${BUSINESS.address.locality}`;

export const bookingPath = (lang: Lang) => (lang === "en" ? "/en/boka" : lang === "de" ? "/de/boka" : "/boka");
export const homePath = (lang: Lang) => (lang === "en" ? "/en" : lang === "de" ? "/de" : "/");

export const ratingLabel = (lang: Lang) => {
  const value = BUSINESS.googleRating.toLocaleString(lang === "en" ? "en-GB" : lang === "de" ? "de-DE" : "sv-SE", {
    minimumFractionDigits: 1,
  });
  if (lang === "en") return `${value} out of 5 on Google`;
  if (lang === "de") return `${value} von 5 bei Google`;
  return `${value} av 5 på Google`;
};
