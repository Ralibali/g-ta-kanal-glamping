import { season } from "./season";
import { tents } from "./tents";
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
export const operator = {
  name: "Aurora Media AB",
  registration: "559272-0220",
  address: "Stjärnorp skolan 1, 585 78 Vreta Kloster",
};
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
  parentOrganization: { "@type": "Organization", name: operator.name, identifier: operator.registration },
  address: { "@type": "PostalAddress", ...contactDetails.address },
  telephone: contactDetails.telephone,
  geo: { "@type": "GeoCoordinates", ...geo }, hasMap: mapUrl,
  priceRange: `SEK ${season.adultRates[0]}–${season.eventRates[3]}`, currenciesAccepted: "SEK",
  containsPlace: tents.map(tent => ({
    "@type": "Accommodation",
    "@id": siteOrigin + "/#tent-" + tent.number,
    name: tent.name,
    accommodationCategory: "Glamping tent",
    occupancy: { "@type": "QuantitativeValue", maxValue: tent.guests },
    petsAllowed: true,
    amenityFeature: ["Heating", "Electricity", "Mini fridge", "Bed linen", "Towels", "Shared shower and toilet"]
      .map(name => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  })),
  makesOffer: season.adultRates.map((price, i) => ({
    "@type": "Offer",
    name: `Glamping · ${i + 1} ${i === 0 ? "vuxen" : "vuxna"} per vardagsnatt`,
    url: siteOrigin + "/boka#priser",
    availabilityStarts: season.firstNight, availabilityEnds: season.lastNight,
    priceCurrency: "SEK", price,
    priceSpecification: {
      "@type": "UnitPriceSpecification", price, priceCurrency: "SEK", valueAddedTaxIncluded: true,
      unitText: "night",
    },
    itemOffered: { "@type": "Service", name: brand,
      areaServed: tents.filter(tent => tent.guests >= i + 1).map(tent => ({ "@id": siteOrigin + "/#tent-" + tent.number })),
    },
  })),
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
