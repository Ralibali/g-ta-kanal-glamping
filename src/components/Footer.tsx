import { Mail, MessageCircle, MapPin } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS, bookingPath, fullAddress, homePath } from "@/config/business";

const COPY = {
  sv: {
    tagline: "Ombonad glamping vid Göta kanal i Östergötland. Natur, komfort och avkoppling – 15 minuter från Linköping.",
    links: "Snabblänkar",
    book: "Boka",
    tents: "Tälten",
    activities: "Aktiviteter",
    findUs: "Hitta hit",
    giftCard: "Presentkort",
    blog: "Guider och inspiration",
    privacy: "Integritet och cookies",
    terms: "Bokningsvillkor",
    contact: "Kontakt",
    chat: "Kontakta oss (chatt)",
    maps: "Öppna i Google Maps",
    explore: "Glamping i närheten",
    operatedBy: "Drivs av",
    orgNr: "org.nr",
    nav: "Sidfotsmeny",
  },
  en: {
    tagline: "Cosy glamping by the Göta Canal in Östergötland, Sweden. Nature, comfort and calm – 15 minutes from Linköping.",
    links: "Quick links",
    book: "Book",
    tents: "The tents",
    activities: "Activities",
    findUs: "Find us",
    giftCard: "Gift cards (Swedish)",
    blog: "Guides (Swedish)",
    privacy: "Privacy and cookies",
    terms: "Booking terms",
    contact: "Contact",
    chat: "Contact us (chat)",
    maps: "Open in Google Maps",
    explore: "Glamping nearby",
    operatedBy: "Operated by",
    orgNr: "reg. no.",
    nav: "Footer navigation",
  },
  de: {
    tagline: "Gemütliches Glamping am Göta-Kanal in Östergötland, Schweden. Natur, Komfort und Ruhe – 15 Minuten von Linköping.",
    links: "Schnellzugriff",
    book: "Buchen",
    tents: "Die Zelte",
    activities: "Aktivitäten",
    findUs: "Anfahrt",
    giftCard: "Gutscheine (Schwedisch)",
    blog: "Ratgeber (Schwedisch)",
    privacy: "Datenschutz und Cookies",
    terms: "Buchungsbedingungen",
    contact: "Kontakt",
    chat: "Kontakt (Chat)",
    maps: "In Google Maps öffnen",
    explore: "Glamping in der Nähe",
    operatedBy: "Betrieben von",
    orgNr: "Org.-Nr.",
    nav: "Fußzeilennavigation",
  },
};

const LANDINGS = [
  { href: "/glamping-linkoping", label: "Glamping nära Linköping" },
  { href: "/glamping-gota-kanal", label: "Glamping vid Göta kanal" },
  { href: "/glamping-ostergotland", label: "Glamping i Östergötland" },
  { href: "/boende-bergs-slussar", label: "Boende vid Bergs slussar" },
  { href: "/glamping-vreta-kloster", label: "Glamping i Vreta Kloster" },
  { href: "/romantisk-weekend-ostergotland", label: "Romantisk weekend" },
];

const Footer = () => {
  const lang = useLang();
  const c = COPY[lang];
  const home = homePath(lang);
  const section = (id: string) => `${home === "/" ? "" : home}/#${id}`.replace("//#", "/#");

  return (
    <footer className="bg-forest-dark text-white py-16 pb-28 md:pb-16">
      <div className="container">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div>
            <p className="font-serif text-2xl font-bold mb-3">{BUSINESS.name}</p>
            <p className="text-white/60 text-sm leading-relaxed">{c.tagline}</p>
            <div className="flex gap-4 mt-5 text-sm text-white/60">
              <a href={BUSINESS.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                Instagram
              </a>
              <a href={BUSINESS.social.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                Facebook
              </a>
            </div>
          </div>

          <div>
            <p className="font-semibold mb-4 text-white/90">{c.links}</p>
            <nav aria-label={c.nav} className="flex flex-col gap-2 text-sm text-white/60">
              <a href={bookingPath(lang)} className="hover:text-white transition-colors">{c.book}</a>
              <a href={section("talten")} className="hover:text-white transition-colors">{c.tents}</a>
              <a href={section("aktiviteter")} className="hover:text-white transition-colors">{c.activities}</a>
              <a href={section("kontakt")} className="hover:text-white transition-colors">{c.findUs}</a>
              <a href="/presentkort" className="hover:text-white transition-colors">{c.giftCard}</a>
              <a href="/blogg" className="hover:text-white transition-colors">{c.blog}</a>
              <a href="/bokningsvillkor" className="hover:text-white transition-colors">{c.terms}</a>
              <a href="/integritet" className="hover:text-white transition-colors">{c.privacy}</a>
            </nav>
          </div>

          <div>
            <p className="font-semibold mb-4 text-white/90">{c.explore}</p>
            <div className="flex flex-col gap-2 text-sm text-white/60">
              {LANDINGS.map((link) => (
                <a key={link.href} href={link.href} className="hover:text-white transition-colors" lang="sv">
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold mb-4 text-white/90">{c.contact}</p>
            <div className="flex flex-col gap-3 text-sm text-white/60">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("open-chat"))}
                className="hover:text-white flex items-center gap-2 transition-colors text-left"
              >
                <MessageCircle size={14} aria-hidden="true" /> {c.chat}
              </button>
              <a href={`mailto:${BUSINESS.email}`} className="hover:text-white flex items-center gap-2 transition-colors">
                <Mail size={14} aria-hidden="true" /> {BUSINESS.email}
              </a>
              <a href={BUSINESS.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-start gap-2 transition-colors">
                <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  {fullAddress()}
                  <span className="block text-white/40">{c.maps}</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-white/40 text-xs flex flex-col md:flex-row gap-2 md:justify-between">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {BUSINESS.name} · {c.operatedBy} {BUSINESS.legalName}, {c.orgNr} {BUSINESS.orgNumber}
          </p>
          <p>{BUSINESS.brand}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
