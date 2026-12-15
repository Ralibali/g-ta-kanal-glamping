import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { bookUrl, homeUrl, languageUrl } from "@/data/lodging";
import { LanguageProvider, t } from "@/i18n/LanguageContext";

export default function NotFound() {
  const { pathname } = useLocation();
  const lang = /^\/en(?:\/|$)/.test(pathname) ? "en" : /^\/de(?:\/|$)/.test(pathname) ? "de" : "sv";
  const [title, book] = { sv: ["Sidan finns inte", "Till bokningen"], en: ["Page not found", "Go to booking"], de: ["Seite nicht gefunden", "Zur Buchung"] }[lang];
  return <LanguageProvider value={lang}>
    <Helmet><html lang={lang} /><title>{title} | Bergs Slussar Glamping</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <Navbar solid />
    <main id="main-content" tabIndex={-1} className="bg-muted px-4 pb-20 pt-36 text-center">
      <p>404</p>
      <h1 className="my-4 text-4xl font-bold">{title}</h1>
      <a className="inline-block rounded-full bg-primary px-6 py-3 text-white" href={bookUrl(lang)}>{book}</a>
      <div className="mt-5 flex flex-wrap justify-center gap-5 underline">
        <a href={homeUrl(lang)}>{t(lang, "Till startsidan", "Home", "Zur Startseite")}</a>
        <a href={languageUrl("/kontakt", lang)}>{t(lang, "Kontakta oss", "Contact us", "Kontakt")}</a>
      </div>
    </main>
    <Footer />
  </LanguageProvider>;
}
