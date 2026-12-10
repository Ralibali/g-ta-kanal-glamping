import type { Lang } from "@/i18n/LanguageContext";

export const siteOrigin = "https://goglampingsweden.se";
export const brand = "Bergs Slussar Glamping";
// Published contact details, shared by visible contact links and structured data.
export const contactDetails = {
  telephone: "+46722254993",
  displayPhone: "+46 72 225 49 93",
  email: "hej@goglampingsweden.se",
  address: {
    streetAddress: "Oscars Slussar 2",
    postalCode: "590 77",
    addressLocality: "Vreta Kloster",
    addressRegion: "Östergötland",
    addressCountry: "SE",
  },
};
export const contactAddress = `${contactDetails.address.streetAddress}, ${contactDetails.address.postalCode} ${contactDetails.address.addressLocality}`;
export const nightlyRate = 700;
export const rate = (lang: Lang = "sv") => new Intl.NumberFormat(
  { sv: "sv-SE", en: "en-GB", de: "de-DE" }[lang],
).format(nightlyRate);
export const homeUrl = (lang: Lang) => lang === "sv" ? "/" : "/" + lang;
export const bookUrl = (lang: Lang) => lang === "sv" ? "/boka" : "/" + lang + "/boka";

const translatedPages = new Set(["/boka", "/kontakt", "/integritet", "/bokningsvillkor", "/glamping-linkoping"]);
export function languageUrl(pathname: string, lang: Lang) {
  const page = pathname.replace(/^\/(en|de)(?=\/|$)/, "").replace(/\/$/, "");
  return translatedPages.has(page) ? (lang === "sv" ? "" : "/" + lang) + page : homeUrl(lang);
}

// Destination Göta kanal's location for the glamping site at Oscars slussar.
export const geo = { latitude: 58.4856051, longitude: 15.5305586 };
export const mapQuery = geo.latitude + "," + geo.longitude;
export const mapUrl = "https://maps.google.com/?q=" + mapQuery;
export const reviewsUrl = "https://www.trustindex.io/reviews/goglampingsweden.se";
export const rating = { value: 4.6, count: 49 };

export const lodgingSchema = {
  "@context": "https://schema.org", "@type": "LodgingBusiness", "@id": siteOrigin + "/#lodging",
  name: brand, alternateName: "Go Glamping Sweden", url: siteOrigin + "/",
  parentOrganization: { "@type": "Organization", name: "Aurora Media AB" },
  address: { "@type": "PostalAddress", ...contactDetails.address },
  telephone: contactDetails.telephone,
  geo: { "@type": "GeoCoordinates", ...geo }, hasMap: mapUrl,
  priceRange: "SEK " + nightlyRate + "+", currenciesAccepted: "SEK",
  potentialAction: {
    "@type": "ReserveAction",
    target: (["sv", "en", "de"] as const).map(lang => ({
      "@type": "EntryPoint",
      inLanguage: lang,
      urlTemplate: siteOrigin + bookUrl(lang),
    })),
  },
  checkinTime: "15:00", checkoutTime: "11:00", email: contactDetails.email,
  image: siteOrigin + "/og-image.jpg",
  sameAs: [
    "https://www.facebook.com/goglampingsweden",
    "https://visitlinkoping.se/boende/bergs-slussar-glamping/",
  ],
};
