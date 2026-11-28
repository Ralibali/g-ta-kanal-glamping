import { BUSINESS, SITE_URL } from "@/config/business";
import { TENTS } from "@/data/tents";
import type { Lang } from "@/i18n/LanguageContext";

/**
 * Central SEO-konfiguration. Används både av SiteMetaManager (klienten) och av
 * scripts/prerender.mjs (byggsteget) så att <head> blir identiskt i den
 * förrenderade HTML:en och efter att React tagit över.
 */

export type Alternates = Partial<Record<Lang | "x-default", string>>;

export interface RouteSeo {
  path: string;
  lang: Lang;
  title: string;
  description: string;
  ogType?: "website" | "article";
  image?: string;
  /** Sökvägar för hreflang. Lämnas tom för enspråkiga sidor. */
  alternates?: Alternates;
  /** Extra JSON-LD som läggs i <head>. */
  jsonLd?: object[];
  /** Brödsmulor (renderas som BreadcrumbList i <head>). Landningssidor skriver egna i body. */
  breadcrumb?: { name: string; path: string }[];
  /** Kanonisk sökväg om den skiljer sig från path (alias). */
  canonicalPath?: string;
  /** Förrendera sidan vid build. */
  prerender?: boolean;
  /** Källfil för sidan – används för att förladda rätt JS-fil i den förrenderade HTML:en. */
  source?: string;
}

const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const HOME_ALTERNATES: Alternates = { sv: "/", en: "/en", de: "/de", "x-default": "/" };
const BOOK_ALTERNATES: Alternates = { sv: "/boka", en: "/en/boka", de: "/de/boka", "x-default": "/boka" };

const address = {
  "@type": "PostalAddress",
  streetAddress: BUSINESS.address.street,
  postalCode: BUSINESS.address.postalCode,
  addressLocality: BUSINESS.address.locality,
  addressRegion: BUSINESS.address.region,
  addressCountry: BUSINESS.address.country,
};

const LODGING_DESCRIPTION: Record<Lang, string> = {
  sv: "Glamping vid Bergs slussar och Göta kanal i Vreta Kloster, Östergötland. Tre ombonade tält med bäddade sängar, värme, el och minikylskåp – cirka 15 minuter från Linköping. Frukost och sen utcheckning som tillval.",
  en: "Glamping at Bergs Locks by the Göta Canal in Vreta Kloster, Östergötland, Sweden. Three cosy tents with made-up beds, heating, electricity and a mini fridge – about 15 minutes from Linköping.",
  de: "Glamping an den Bergs-Schleusen am Göta-Kanal in Vreta Kloster, Östergötland, Schweden. Drei gemütliche Zelte mit bezogenen Betten, Heizung, Strom und Minikühlschrank – etwa 15 Minuten von Linköping.",
};

/** Huvudentiteten (anläggningen + företaget + webbplatsen) – på startsidor och bokningssidor. */
export function businessGraph(lang: Lang): object {
  const lodgingId = `${SITE_URL}/#lodging`;
  const orgId = `${SITE_URL}/#org`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LodgingBusiness", "Campground"],
        "@id": lodgingId,
        name: BUSINESS.name,
        alternateName: [BUSINESS.brand, "Glamping i Bergs slussar", "Glamping Bergs Slussar"],
        description: LODGING_DESCRIPTION[lang],
        disambiguatingDescription:
          "Bergs Slussar Glamping (Go Glamping Sweden) är en fristående glampinganläggning som drivs av Aurora Media AB. Den är inte samma verksamhet som, ägs inte av och har ingen affärsrelation med Bergs Slussar Vandrarhem eller andra aktörer vid Bergs slussar.",
        url: `${SITE_URL}/`,
        email: BUSINESS.email,
        image: [OG_IMAGE],
        priceRange: "$$",
        currenciesAccepted: "SEK",
        checkinTime: BUSINESS.checkIn,
        checkoutTime: BUSINESS.checkOut,
        numberOfRooms: BUSINESS.tentCount,
        address,
        geo: { "@type": "GeoCoordinates", latitude: BUSINESS.geo.latitude, longitude: BUSINESS.geo.longitude },
        hasMap: BUSINESS.googleMapsUrl,
        availableLanguage: ["sv", "en", "de"],
        amenityFeature: [
          "Bäddade sängar med sänglinne och handdukar",
          "Värme",
          "El och laddning",
          "Minikylskåp",
          "Fläkt",
          "Kaffe och te",
          "Servicehus med dusch och toalett",
          "Städning ingår",
          "Parkering i närheten",
          "Frukost som tillval",
        ].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
        containsPlace: TENTS.map((tent) => ({
          "@type": "Accommodation",
          name: tent.name.sv,
          occupancy: { "@type": "QuantitativeValue", maxValue: tent.maxGuests, unitCode: "C62" },
          bed: tent.sofaBed ? "Dubbelsäng och bäddsoffa" : "Dubbelsäng",
        })),
        containedInPlace: { "@type": "TouristAttraction", name: "Bergs slussar, Göta kanal" },
        parentOrganization: { "@id": orgId },
        sameAs: [BUSINESS.social.facebook, BUSINESS.social.instagram, ...BUSINESS.listings],
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: BUSINESS.legalName,
        brand: { "@type": "Brand", name: BUSINESS.brand },
        url: `${SITE_URL}/`,
        email: BUSINESS.email,
        identifier: { "@type": "PropertyValue", propertyID: "Organisationsnummer", value: BUSINESS.orgNumber },
        address,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: BUSINESS.name,
        inLanguage: ["sv-SE", "en", "de"],
        publisher: { "@id": orgId },
      },
    ],
  };
}

const LANDING = (path: string, source: string, title: string, description: string): RouteSeo => ({
  path,
  lang: "sv",
  title,
  description,
  prerender: true,
  source: `src/pages/${source}.tsx`,
});

export const ROUTE_SEO: Record<string, RouteSeo> = {
  "/": {
    path: "/",
    source: "src/pages/Index.tsx",
    lang: "sv",
    title: "Bergs Slussar Glamping – tält vid Göta kanal nära Linköping",
    description:
      "Sov i ombonade glampingtält med bäddade sängar, värme och el vid slusstrappan i Berg – 15 min från Linköping. Allt ingår. Se lediga datum och boka direkt.",
    alternates: HOME_ALTERNATES,
    jsonLd: [businessGraph("sv")],
    prerender: true,
  },
  "/en": {
    path: "/en",
    source: "src/pages/Index.tsx",
    lang: "en",
    title: "Bergs Slussar Glamping – glamping by the Göta Canal, Sweden",
    description:
      "Cosy glamping tents with made-up beds, heating and electricity at Bergs Locks on the Göta Canal – 15 minutes from Linköping. Everything included. Book direct.",
    alternates: HOME_ALTERNATES,
    jsonLd: [businessGraph("en")],
    prerender: true,
  },
  "/de": {
    path: "/de",
    source: "src/pages/Index.tsx",
    lang: "de",
    title: "Glamping am Göta-Kanal – Bergs Slussar bei Linköping",
    description:
      "Gemütliche Glamping-Zelte mit bezogenen Betten, Heizung und Strom an der Schleusentreppe von Berg am Göta-Kanal – 15 Minuten von Linköping. Direkt buchen.",
    alternates: HOME_ALTERNATES,
    jsonLd: [businessGraph("de")],
    prerender: true,
  },
  "/boka": {
    path: "/boka",
    source: "src/pages/Boka.tsx",
    lang: "sv",
    title: "Boka glamping vid Bergs slussar – lediga datum och priser",
    description:
      "Se lediga datum och boka ett ombonat glampingtält vid Bergs slussar och Göta kanal. Bäddade sängar, värme och el ingår. Kostnadsfri avbokning.",
    alternates: BOOK_ALTERNATES,
    breadcrumb: [
      { name: "Hem", path: "/" },
      { name: "Boka", path: "/boka" },
    ],
    prerender: true,
  },
  "/en/boka": {
    path: "/en/boka",
    source: "src/pages/Boka.tsx",
    lang: "en",
    title: "Book glamping at Bergs Locks – dates and prices",
    description:
      "Check availability and book a cosy glamping tent at Bergs Locks on the Göta Canal, Sweden. Made-up beds, heating and electricity included. Free cancellation.",
    alternates: BOOK_ALTERNATES,
    breadcrumb: [
      { name: "Home", path: "/en" },
      { name: "Book", path: "/en/boka" },
    ],
    prerender: true,
  },
  "/de/boka": {
    path: "/de/boka",
    source: "src/pages/Boka.tsx",
    lang: "de",
    title: "Glamping am Göta-Kanal buchen – Termine und Preise",
    description:
      "Freie Termine prüfen und ein gemütliches Glamping-Zelt an den Bergs-Schleusen am Göta-Kanal buchen. Bezogene Betten, Heizung und Strom inklusive.",
    alternates: BOOK_ALTERNATES,
    breadcrumb: [
      { name: "Startseite", path: "/de" },
      { name: "Buchen", path: "/de/boka" },
    ],
    prerender: true,
  },
  "/presentkort": {
    path: "/presentkort",
    source: "src/pages/Presentkort.tsx",
    lang: "sv",
    title: "Presentkort på glamping – ge bort en natt vid Göta kanal",
    description:
      "Ge bort en natt i ombonat glampingtält vid Bergs slussar och Göta kanal. Välj belopp, få presentkortet via e-post och låt mottagaren välja datum under säsongen.",
    breadcrumb: [
      { name: "Hem", path: "/" },
      { name: "Presentkort", path: "/presentkort" },
    ],
    prerender: true,
  },
  "/glamping-linkoping": LANDING(
    "/glamping-linkoping",
    "GlampingLinkoping",
    "Glamping nära Linköping – ombonade tält 15 min från stan",
    "Glamping 15 minuter från Linköping vid Bergs slussar och Göta kanal. Bäddade tält med värme och el – perfekt för en weekend nära naturen. Boka direkt.",
  ),
  "/glamping-gota-kanal": LANDING(
    "/glamping-gota-kanal",
    "GlampingGotaKanal",
    "Glamping vid Göta kanal – sov vid slusstrappan i Berg",
    "Glampa mitt vid Göta kanal och Bergs slussar. Ombonade tält med värme, el och bäddade sängar – nära slussar, Roxen och cykelleden. Se lediga datum.",
  ),
  "/glamping-ostergotland": LANDING(
    "/glamping-ostergotland",
    "GlampingOstergotland",
    "Glamping i Östergötland – Bergs slussar och Göta kanal",
    "Upptäck glamping i Östergötland vid Bergs slussar och Göta kanal. Ombonade tält, bäddade sängar och lugn natur – 15 minuter från Linköping.",
  ),
  "/boende-bergs-slussar": LANDING(
    "/boende-bergs-slussar",
    "BoendeBergsSlussar",
    "Boende vid Bergs slussar – glampingtält vid Göta kanal",
    "Boende vid Bergs slussar i ombonade glampingtält med bäddade sängar, värme och el. Sov mitt vid Göta kanal – 15 minuter från Linköping.",
  ),
  "/overnattning-bergs-slussar": LANDING(
    "/overnattning-bergs-slussar",
    "OvernattningBergsSlussar",
    "Övernattning vid Bergs slussar – glamping vid kanalen",
    "Övernatta vid Bergs slussar i ombonade glampingtält. Bäddade sängar, värme och el, incheckning från 15:00 och lugn miljö vid Göta kanal.",
  ),
  "/boende-gota-kanal": LANDING(
    "/boende-gota-kanal",
    "BoendeGotaKanal",
    "Boende vid Göta kanal – glamping vid Bergs slussar",
    "Bo vid Göta kanal i ombonade glampingtält vid Bergs slussar. Bäddade sängar, värme och el – 15 minuter från Linköping och nära cykelleden.",
  ),
  "/glamping-vreta-kloster": LANDING(
    "/glamping-vreta-kloster",
    "GlampingVretaKloster",
    "Glamping i Vreta Kloster – nära klosterruinen och Göta kanal",
    "Glamping i Vreta Kloster vid Bergs slussar. Ombonade tält vid Göta kanal med bäddade sängar, nära klosterruinen, Roxen och Bergsbaden.",
  ),
  "/romantisk-weekend-ostergotland": LANDING(
    "/romantisk-weekend-ostergotland",
    "RomantiskWeekendOstergotland",
    "Romantisk weekend i Östergötland – glamping för två",
    "Planera en romantisk weekend i Östergötland med glamping vid Göta kanal. Bäddat tält, frukost som tillval och solnedgång över Roxen – nära Linköping.",
  ),
  "/bokningsvillkor": {
    path: "/bokningsvillkor",
    source: "src/pages/BookingTerms.tsx",
    lang: "sv",
    title: "Bokningsvillkor – Bergs Slussar Glamping",
    description:
      "Bokningsvillkor för glamping vid Bergs slussar: avbokning, in- och utcheckning, sen utcheckning, tillval och ordningsregler.",
    prerender: true,
  },
  "/integritet": {
    path: "/integritet",
    source: "src/pages/Privacy.tsx",
    lang: "sv",
    title: "Integritet och cookies – Bergs Slussar Glamping",
    description: "Så behandlar Bergs Slussar Glamping (Aurora Media AB) personuppgifter, cookies och valfri statistik.",
    prerender: true,
  },
  "/blogg": {
    path: "/blogg",
    lang: "sv",
    title: "Bloggen – tips om Göta kanal, Bergs slussar och glamping",
    description:
      "Guider och förberedelser inför glamping vid Göta kanal och Bergs slussar i Östergötland: packlistor, ankomst, väder och utflykter.",
  },
  // Alias som kanoniseras till huvudadressen.
  "/en/book": { path: "/en/book", lang: "en", title: "Book glamping at Bergs Locks – dates and prices", description: "Check availability and book a cosy glamping tent by the Göta Canal.", canonicalPath: "/en/boka", alternates: BOOK_ALTERNATES },
  "/de/buchen": { path: "/de/buchen", lang: "de", title: "Glamping am Göta-Kanal buchen – Termine und Preise", description: "Verfügbarkeit prüfen und ein Glamping-Zelt am Göta-Kanal buchen.", canonicalPath: "/de/boka", alternates: BOOK_ALTERNATES },
};

/** Gäst- och personalsidor som aldrig ska indexeras. */
export const PRIVATE_PATHS = [
  "/admin",
  "/stad",
  "/cleaning",
  "/jobb",
  "/frukost",
  "/breakfast",
  "/checkin",
  "/checka-in",
  "/en/checkin",
  "/de/checkin",
  "/incheckad",
  "/en/checked-in",
  "/de/eingecheckt",
  "/chat",
  "/unsubscribe",
  "/stay/",
  "/en/stay/",
  "/de/stay/",
  "/under-vistelsen",
  "/during-your-stay",
  "/de/under-vistelsen",
  "/s/",
  "/sup",
  "/presentkort/tack",
];

export const normalizePath = (pathname: string) => {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
};

export const isPrivatePath = (pathname: string) => {
  const path = normalizePath(pathname);
  return PRIVATE_PATHS.some((prefix) =>
    prefix.endsWith("/") ? `${path}/`.startsWith(prefix) : path === prefix || path.startsWith(`${prefix}/`),
  );
};

export const isBlogPath = (pathname: string) => normalizePath(pathname).startsWith("/blogg/");

export const langForPath = (pathname: string): Lang => {
  const path = normalizePath(pathname);
  if (path === "/en" || path.startsWith("/en/") || path === "/during-your-stay") return "en";
  if (path === "/de" || path.startsWith("/de/")) return "de";
  return "sv";
};

export const PRERENDER_PATHS = Object.values(ROUTE_SEO)
  .filter((route) => route.prerender)
  .map((route) => route.path);
