import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { bookUrl } from "@/data/lodging";

export default function NotFound() {
  const { pathname } = useLocation();
  const lang = /^\/en(?:\/|$)/.test(pathname) ? "en" : /^\/de(?:\/|$)/.test(pathname) ? "de" : "sv";
  const [title, book] = { sv: ["Sidan finns inte", "Till bokningen"], en: ["Page not found", "Go to booking"], de: ["Seite nicht gefunden", "Zur Buchung"] }[lang];
  return <main className="grid min-h-screen place-items-center bg-muted px-4 text-center">
    <Helmet><html lang={lang} /><title>{title} | Bergs Slussar Glamping</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <div><p>404</p><h1 className="my-4 text-4xl font-bold">{title}</h1>
      <a className="inline-block rounded-full bg-primary px-6 py-3 text-white" href={bookUrl(lang)}>{book}</a>
      <nav className="mt-5 flex justify-center gap-5 underline" aria-label="Language"><a href="/">Svenska</a><a href="/en">English</a><a href="/de">Deutsch</a></nav>
    </div>
  </main>;
}
