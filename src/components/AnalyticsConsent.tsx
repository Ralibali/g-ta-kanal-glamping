import { readPrivacyConsent, storePrivacyConsent } from '@/lib/privacyConsent';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { setAnalyticsConsent } from '@/lib/ga4Runtime';
import { Cookie } from 'lucide-react';
import { langForPath } from '@/seo/routes';

const KEY = 'glamping_ga4_consent_v2';

const COPY = {
  sv: {
    settings: 'Cookieinställningar',
    title: 'Valfri statistik',
    text: 'Med ditt samtycke använder vi Google Analytics 4 och statistikcookies för att förstå hur webbplatsen används. Du kan ändra ditt val via Cookieinställningar.',
    more: 'Läs om integritet och cookies',
    deny: 'Endast nödvändiga',
    accept: 'Acceptera statistik',
  },
  en: {
    settings: 'Cookie settings',
    title: 'Optional statistics',
    text: 'With your consent we use Google Analytics 4 and statistics cookies to understand how the website is used. You can change your choice via Cookie settings.',
    more: 'Privacy and cookies (Swedish)',
    deny: 'Necessary only',
    accept: 'Accept statistics',
  },
  de: {
    settings: 'Cookie-Einstellungen',
    title: 'Optionale Statistik',
    text: 'Mit Ihrer Einwilligung nutzen wir Google Analytics 4 und Statistik-Cookies, um zu verstehen, wie die Website genutzt wird. Sie können Ihre Wahl über die Cookie-Einstellungen ändern.',
    more: 'Datenschutz und Cookies (Schwedisch)',
    deny: 'Nur notwendige',
    accept: 'Statistik akzeptieren',
  },
};

export default function AnalyticsConsent() {
  const { pathname } = useLocation();
  const c = COPY[langForPath(pathname)];
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(!readPrivacyConsent(KEY)); }, []);
  const choose = (accepted: boolean) => {
    storePrivacyConsent(KEY, accepted);
    setAnalyticsConsent(accepted); setOpen(false);
  };
  if (!open) return <button type="button" onClick={() => setOpen(true)} aria-label={c.settings} title={c.settings} className="fixed bottom-2 left-2 z-40 inline-flex items-center gap-1.5 rounded-full md:rounded border bg-background/90 p-1.5 md:px-2 md:py-1 text-xs text-muted-foreground shadow-sm"><Cookie size={14} aria-hidden="true" /><span className="hidden md:inline">{c.settings}</span></button>;
  return <section role="dialog" aria-labelledby="analytics-consent-title" className="fixed bottom-3 left-3 right-3 md:right-auto md:bottom-5 md:left-5 z-[70] md:max-w-sm rounded-xl border bg-background p-3.5 md:p-4 text-foreground shadow-lg">
    <h2 id="analytics-consent-title" className="font-semibold text-sm">{c.title}</h2>
    <p className="my-1.5 text-xs leading-relaxed">{c.text} <a href="/integritet" className="underline">{c.more}</a>.</p>
    <div className="grid grid-cols-2 gap-2"><button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => choose(false)}>{c.deny}</button><button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => choose(true)}>{c.accept}</button></div>
  </section>;
}
