import { homeUrl, bookUrl, mapUrl, contactDetails, contactAddress } from "@/data/lodging";
import { Mail, MessageCircle } from "lucide-react";
import { useLang, t } from "@/i18n/LanguageContext";

const Footer = () => {
  const lang = useLang();
  const homePath = homeUrl(lang);
  const bookingPath = bookUrl(lang);
  const sectionHref = (section: string) => `${homePath}#${section}`;

  return (
    <footer className="bg-forest-dark text-white py-16">
      <div className="container">
        <div className="grid md:grid-cols-3 gap-10 mb-12">
          <div>
            <p className="font-serif text-2xl font-bold mb-3">Bergs Slussar Glamping</p>
            <p className="text-white/60 text-sm leading-relaxed">
              {t(lang, "Mysig glamping vid Göta kanal i Östergötland. Natur, komfort och avkoppling – 15 minuter från Linköping.", "Cosy glamping by Göta Canal in Östergötland. Nature, comfort and relaxation – 15 minutes from Linköping.", "Glamping am Göta-Kanal in Östergötland, etwa 15 Minuten von Linköping entfernt.")}
            </p>
            <p className="text-white/70 text-sm mt-4">© {new Date().getFullYear()} Bergs Slussar Glamping</p>
          </div>

          <div>
            <p className="font-semibold mb-4 text-white/90">{t(lang, "Snabblänkar", "Quick links", "Links")}</p>
            <nav aria-label={t(lang, "Sidfotsmeny", "Footer navigation", "Weitere Seiten")} className="flex flex-col gap-2 text-sm text-white/60">
              <a href={bookingPath} className="hover:text-white transition-colors">{t(lang, "Boka", "Book", "Buchen")}</a>
              <a href={sectionHref("talten")} className="hover:text-white transition-colors">{t(lang, "Om tälten", "The tents", "Die Zelte")}</a>
              <a href={sectionHref("aktiviteter")} className="hover:text-white transition-colors">{t(lang, "Aktiviteter", "Activities", "Aktivitäten")}</a>
              <a href={sectionHref("kontakt")} className="hover:text-white transition-colors">{t(lang, "Hitta hit", "Find us", "Anfahrt")}</a>
              <a href={sectionHref("faq")} className="hover:text-white transition-colors">FAQ</a>
              <a href="/blogg" hrefLang="sv" className="hover:text-white transition-colors">{t(lang, "Blogg och guider", "Blog and guides (in Swedish)", "Blog und Reiseführer (auf Schwedisch)")}</a>
              <a href={(lang === "sv" ? "" : "/" + lang) + "/integritet"} className="hover:text-white transition-colors">{t(lang, "Integritet och cookies", "Privacy and cookies", "Datenschutz")}</a>
              <a href={(lang === "sv" ? "" : "/" + lang) + "/bokningsvillkor"} className="hover:text-white transition-colors">{t(lang, "Bokningsvillkor", "Booking terms", "Buchungsbedingungen")}</a>
              <a href={(lang === "sv" ? "" : "/" + lang) + "/glamping-linkoping"} className="hover:text-white transition-colors">{t(lang, "Glamping nära Linköping", "Glamping near Linköping", "Glamping bei Linköping")}</a>
              {lang === "sv" && <>
                <a href="/presentkort">Presentkort</a>
                <a href="/presentkort#angra-avtal">Ångra köp av presentkort</a>
                <a href="/blogg/infor-din-vistelse">Inför din vistelse</a>
                <a href="/boende-bergs-slussar">Boende vid Bergs slussar</a>
                <a href="/boende-gota-kanal">Boende längs Göta kanal</a>
                <a href="/glamping-gota-kanal">Glamping vid Göta kanal</a>
                <a href="/glamping-vreta-kloster">Glamping vid Vreta kloster</a>
                <a href="/glamping-ostergotland">Glamping i Östergötland</a>
                <a href="/glamping-i-maj">Glamping i maj</a>
                <a href="/hostglamping">Höstglamping</a>
              </>}
            </nav>
          </div>

          <div>
            <p className="font-semibold mb-4 text-white/90">{t(lang, "Kontakt", "Contact", "Kontakt")}</p>
            <div className="flex flex-col gap-3 text-sm text-white/60">
              <address className="not-italic">{contactAddress}</address>
              <a href={(lang === "sv" ? "" : "/" + lang) + "/kontakt"}
                className="hover:text-white flex items-center gap-2 transition-colors text-left"
              >
                <MessageCircle size={14} aria-hidden="true" /> {t(lang, "Kontakta oss", "Contact us", "Kontakt")}
              </a>
              <a href={`tel:${contactDetails.telephone}`} className="hover:text-white">{contactDetails.displayPhone}</a>
              <a href={`mailto:${contactDetails.email}`} className="hover:text-white flex items-center gap-2 transition-colors">
                <Mail size={14} aria-hidden="true" /> {contactDetails.email}
              </a>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                {t(lang, "Öppna i Google Maps", "Open in Google Maps", "In Google Maps öffnen")}
              </a>
              <div className="flex gap-4 mt-2">
                <a
                  href="https://www.facebook.com/goglampingsweden"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
