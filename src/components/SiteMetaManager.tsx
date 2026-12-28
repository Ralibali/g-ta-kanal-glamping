import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { languageUrl, brand, siteOrigin } from "@/data/lodging";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  }} />;
}

export function GuestLanguageHead({ lang, title }: { lang: string; title: string }) {
  return <Helmet><html lang={lang} /><title>{title} | {brand}</title></Helmet>;
}

export function PrivateHead() {
  return <Helmet><title>Gästsida | {brand}</title><meta name="robots" content="noindex,nofollow" />
    <meta name="referrer" content="no-referrer" /></Helmet>;
}

export default function PageHead({ title, description, article = false, image = "/og-image.jpg", imageAlt }: {
  title: string; description: string; article?: boolean; image?: string; imageAlt?: string;
}) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const lang = /^\/de(?:\/|$)/.test(path) ? "de" : /^\/en(?:\/|$)/.test(path) ? "en" : "sv";
  const translated = path === languageUrl(path, lang);
  // Google cuts long titles. og:site_name and the site name carry the brand when it does not fit.
  const branded = title + " | " + brand;
  const fullTitle = title.includes(brand) || branded.length > 60 ? title : branded;
  const imageUrl = new URL(image, siteOrigin).href;
  return <Helmet>
    <html lang={lang} /><title>{fullTitle}</title>
    <meta name="description" content={description} /><meta name="robots" content="index,follow,max-image-preview:large" />
    <link rel="canonical" href={siteOrigin + path} />
    {translated && (["sv", "en", "de", "x-default"] as const).map(code =>
      <link key={code} rel="alternate" hrefLang={code} href={siteOrigin + languageUrl(path, code === "x-default" ? "sv" : code)} />)}
    <meta property="og:type" content={article ? "article" : "website"} />
    <meta property="og:site_name" content={brand} /><meta property="og:title" content={fullTitle} />
    <meta property="og:description" content={description} /><meta property="og:url" content={siteOrigin + path} />
    <meta property="og:image" content={imageUrl} />
    {imageAlt && <meta property="og:image:alt" content={imageAlt} />}
    <meta property="og:locale" content={{ sv: "sv_SE", en: "en_GB", de: "de_DE" }[lang]} />
    <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:image" content={imageUrl} />
    {imageAlt && <meta name="twitter:image:alt" content={imageAlt} />}
    <meta name="twitter:title" content={fullTitle} /><meta name="twitter:description" content={description} />
  </Helmet>;
}
