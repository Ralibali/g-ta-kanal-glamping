import { bookingConfig } from "@/lib/booking-provider";

export const planningSlugs = [
  "ankomstplan-glamping-resa", "matplan-glamping-fore-avresa", "avreseplan-glamping-utcheckning",
  "packlista-glamping-eget-och-ingar", "planera-glampingvistelse-vaxlande-vader",
  "separata-bokningar-gemensam-glampingresa", "planera-glamping-med-vanner",
  "glomt-kvar-efter-glamping", "glamping-utan-bil-sista-strackan", "glamping-en-eller-tva-natter",
];
export const legacyGuestPaths = ["/checka-in", "/hantera-din-bokning-nedan", "/incheckning-glamping", "/bokniung"];

export const redirects: Record<string, string> = {
  "/overnattning-bergs-slussar": "/boende-bergs-slussar",
  "/glamping-berg": "/",
  "/upplev-unik-glamping-vid-bergs-slussar-ditt-perfekta-boende-i-sommar": "/boende-bergs-slussar",
  "/category/okategoriserad-sv": "/blogg", "/contact-us": "/kontakt", "/about-us": "/", "/villkor": "/bokningsvillkor",
  "/en/book": "/en/boka", "/de/buchen": "/de/boka",
  "/blog": "/blogg",
  // Old language-prefixed guide links point to the existing Swedish originals.
  ...Object.fromEntries(["en", "de"].flatMap(lang =>
    ["/blogg", "/glamping-gota-kanal", "/glamping-ostergotland"].map(path => ["/" + lang + path, path]))),
  ...Object.fromEntries(planningSlugs.map(slug => ["/blogg/" + slug, "/blogg/infor-din-vistelse"])),
  ...Object.fromEntries(bookingConfig.provider === "stayboost" ? legacyGuestPaths.map(path => [path, "/boka"]) : []),
};
