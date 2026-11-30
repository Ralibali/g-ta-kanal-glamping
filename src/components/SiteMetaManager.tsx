import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { bookUrl, brand, homeUrl, siteOrigin } from "@/data/lodging";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  }} />;
}

export function PrivateHead() {
  return <Helmet><title>Gästsida | {brand}</title><meta name="robots" content="noindex,nofollow" />
    <meta name="referrer" content="no-referrer" /></Helmet>;
}

export default function PageHead({ title, description, article = false }: {
  title: string; description: string; article?: boolean;
}) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const lang = /^\/de(?:\/|$)/.test(path) ? "de" : /^\/en(?:\/|$)/.test(path) ? "en" : "sv";
  const translated = path === homeUrl(lang) ? homeUrl : path === bookUrl(lang) ? bookUrl : null;
  const fullTitle = title.includes(brand) ? title : title + " | " + brand;
  return <Helmet>
    <html lang={lang} /><title>{fullTitle}</title>
    <meta name="description" content={description} /><meta name="robots" content="index,follow" />
    <link rel="canonical" href={siteOrigin + path} />
    {translated && (["sv", "en", "de", "x-default"] as const).map(code =>
      <link key={code} rel="alternate" hrefLang={code} href={siteOrigin + translated(code === "x-default" ? "sv" : code)} />)}
    <meta property="og:type" content={article ? "article" : "website"} />
    <meta property="og:site_name" content={brand} /><meta property="og:title" content={fullTitle} />
    <meta property="og:description" content={description} /><meta property="og:url" content={siteOrigin + path} />
    <meta property="og:locale" content={{ sv: "sv_SE", en: "en_GB", de: "de_DE" }[lang]} />
    <meta name="twitter:title" content={fullTitle} /><meta name="twitter:description" content={description} />
  </Helmet>;
}
