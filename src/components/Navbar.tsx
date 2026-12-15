import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { useHydrated } from "@/hooks/useHydrated";
import { bookUrl, homeUrl, languageUrl } from "@/data/lodging";
import { useLang, t, type Lang } from "@/i18n/LanguageContext";

interface NavbarProps {
  solid?: boolean;
  sectionLinks?: { label: string; href: string }[];
}

export default function Navbar({ solid = false, sectionLinks }: NavbarProps) {
  const lang = useLang();
  const { pathname, search, hash } = useLocation();
  const hydrated = useHydrated();
  const [pastTop, setPastTop] = useState(false);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const home = homeUrl(lang);
  const onBookingPage = pathname.replace(/\/$/, "") === bookUrl(lang);
  const booking = pathname === home || onBookingPage ? "#boka" : bookUrl(lang);
  const links = sectionLinks?.map(({ label, href }) => [label, href]) ?? [
    [t(lang, "Tälten", "The tents", "Die Zelte"), home + "#talten"],
    [t(lang, "Om platsen", "The setting", "Der Ort"), home + "#om-oss"],
    [t(lang, "Att göra", "Things to do", "Aktivitäten"), home + "#aktiviteter"],
    [t(lang, "Hitta hit", "Find us", "Anfahrt"), home + "#kontakt"],
  ];
  const contact = (lang === "sv" ? "" : "/" + lang) + "/kontakt";
  const book = t(lang, "Boka", "Book", "Buchen");

  useEffect(() => {
    if (solid) return;
    const update = () => setPastTop(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [solid]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  const languages = <div className="canal-languages" role="group" aria-label={t(lang, "Språk", "Language", "Sprache")}>
    {(["sv", "en", "de"] as Lang[]).map(target =>
      <Link key={target} to={{ pathname: languageUrl(pathname, target), search: onBookingPage && hydrated ? search : "", hash: onBookingPage && hydrated ? hash : "" }} hrefLang={target} lang={target}
        aria-label={{ sv: "SV – Svenska", en: "EN – English", de: "DE – Deutsch" }[target]}
        aria-current={lang === target ? "page" : undefined}
        onClick={() => {
          try { localStorage.setItem("lang-choice", target); } catch { /* The URL still selects the language. */ }
          setOpen(false);
        }}>{target.toUpperCase()}</Link>
    )}
  </div>;

  return <nav className={`canal-nav ${solid || pastTop || open ? "canal-nav-solid" : ""}`} aria-label={t(lang, "Huvudmeny", "Main navigation", "Hauptnavigation")}>
    <a className="canal-skip" href="#main-content">{t(lang, "Till innehållet", "Skip to content", "Zum Inhalt")}</a>
    <div className="canal-wrap canal-nav-inner">
      <a className="canal-brand" href={home} aria-label="Bergs Slussar Glamping" onClick={() => setOpen(false)}>
        <img src="/favicon.svg" width="36" height="36" alt="" />
        <span className="canal-wordmark">Bergs Slussar <small>Glamping</small></span>
      </a>
      <div className="canal-nav-desktop">
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        {languages}
      </div>
      <div className="canal-nav-actions">
        <a className="canal-nav-book" href={booking} onClick={() => setOpen(false)}>{book} <ArrowRight size={15} aria-hidden="true" /></a>
        <button ref={button} className="canal-menu-toggle" type="button" aria-expanded={open} aria-controls="mobile-navigation"
          aria-label={open ? t(lang, "Stäng meny", "Close menu", "Menü schließen") : t(lang, "Öppna meny", "Open menu", "Menü öffnen")} onClick={() => setOpen(!open)}>
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </div>
    {open && <div id="mobile-navigation" className="canal-mobile-links canal-wrap">
      {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      <a href="/blogg" hrefLang="sv" onClick={() => setOpen(false)}>
        {t(lang, "Blogg och guider", "Blog and guides (in Swedish)", "Blog und Reiseführer (auf Schwedisch)")}
      </a>
      <a href={contact} onClick={() => setOpen(false)}>{t(lang, "Kontakta oss", "Contact us", "Kontakt")}</a>
      {languages}
    </div>}
  </nav>;
}
