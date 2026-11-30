import { useLang, t } from "@/i18n/LanguageContext";
import { rating, reviewsUrl } from "@/data/lodging";

const excerpts = [
  { name: "Lena", month: "2026-07", excerpt: "Läget 10 av 10, sängar 10 och servicen 10." },
  { name: "Natasha", month: "2026-06", excerpt: "Mycket fint läge och omgivning!" },
  { name: "Tove", month: "2025-08", excerpt: "Bra läge nära Linköping." },
];

export default function TestimonialSection() {
  const lang = useLang();
  const locale = { sv: "sv-SE", en: "en-GB", de: "de-DE" }[lang];
  return <section id="omdomen" className="bg-forest-dark py-20 text-white">
    <div className="container">
      <h2 className="text-center font-serif text-3xl md:text-5xl">{t(lang, "Omdömen", "Guest reviews", "Gästebewertungen")}</h2>
      <p className="my-6 text-center"><a className="underline underline-offset-4" href={reviewsUrl}>
        {rating.value.toLocaleString(locale)}/5 · {rating.count} {t(lang, "omdömen hos Trustindex", "reviews on Trustindex", "Bewertungen bei Trustindex")}
      </a></p>
      <div className="grid gap-5 md:grid-cols-3">{excerpts.map(review =>
        <figure key={review.name} className="rounded-2xl bg-card p-6 text-foreground">
          <blockquote lang="sv" cite={reviewsUrl} className="text-lg">”{review.excerpt}”</blockquote>
          <figcaption className="mt-4 text-sm text-muted-foreground">{review.name} · <time dateTime={review.month}>
            {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(review.month + "-01"))}
          </time></figcaption>
        </figure>)}</div>
    </div>
  </section>;
}
