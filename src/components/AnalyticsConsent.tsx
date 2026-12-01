import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { readPrivacyConsent, storePrivacyConsent } from "@/lib/privacyConsent";
import { setAnalyticsConsent } from "@/lib/ga4Runtime";

const key = "glamping_ga4_consent_v2";
const copy = {
  sv: ["Cookieinställningar", "Valfri statistik", "Vi använder Google Analytics 4 för besöksstatistik om du godkänner det. Du kan ändra ditt val här.", "Integritet och cookies", "Endast nödvändiga", "Acceptera statistik"],
  en: ["Cookie settings", "Optional analytics", "With your permission we use Google Analytics 4 for visitor statistics. You can change your choice here.", "Privacy and cookies", "Necessary only", "Accept analytics"],
  de: ["Cookie-Einstellungen", "Optionale Statistik", "Mit Ihrer Zustimmung verwenden wir Google Analytics 4 für Besucherstatistiken. Ihre Wahl können Sie hier ändern.", "Datenschutz und Cookies", "Nur notwendige", "Statistik zulassen"],
};
export default function AnalyticsConsent() {
  const { pathname } = useLocation();
  const lang = /^\/en(?:\/|$)/.test(pathname) ? "en" : /^\/de(?:\/|$)/.test(pathname) ? "de" : "sv";
  const [settings, heading, body, policy, decline, accept] = copy[lang];
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(!readPrivacyConsent(key)); }, []);
  const choose = (accepted: boolean) => {
    storePrivacyConsent(key, accepted);
    setAnalyticsConsent(accepted);
    setOpen(false);
  };
  return <aside aria-label={settings} className="bg-background px-4 pb-24 pt-3 text-center sm:pb-4">
    {open ? <section className="mx-auto max-w-lg rounded-xl border p-4 text-left">
      <h2 className="font-semibold">{heading}</h2><p className="my-2 text-sm">{body} <a className="underline" href={(lang === "sv" ? "" : "/" + lang) + "/integritet"}>{policy}</a></p>
      <div className="flex flex-wrap gap-3">{[decline, accept].map((label, i) => <button key={label} type="button" className="min-h-11 rounded border px-3" onClick={() => choose(i === 1)}>{label}</button>)}</div>
    </section> : <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded border px-4 text-sm">{settings}</button>}
  </aside>;
}
