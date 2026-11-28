import { SITE_URL } from "@/config/business";
import type { Lang } from "@/i18n/LanguageContext";
import { ROUTE_SEO, isBlogPath, isPrivatePath, langForPath, normalizePath, type RouteSeo } from "./routes";

/**
 * Bygger <head>-taggarna för en sökväg. Samma lista används av byggsteget
 * (headTagsToHtml) och av klienten (SiteMetaManager) så att de aldrig glider isär.
 */

export type HeadTag =
  | { tag: "title"; text: string }
  | { tag: "meta"; attrs: Record<string, string> }
  | { tag: "link"; attrs: Record<string, string> }
  | { tag: "script"; attrs: Record<string, string>; text: string };

const INDEX = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const NOINDEX = "noindex, nofollow, noarchive";
const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const OG_LOCALE: Record<Lang, string> = { sv: "sv_SE", en: "en_GB", de: "de_DE" };

export type PageKind = "route" | "blog" | "private" | "unknown";

export function classifyPath(pathname: string): { kind: PageKind; seo?: RouteSeo; lang: Lang } {
  const path = normalizePath(pathname);
  const lang = langForPath(path);
  if (isPrivatePath(path)) return { kind: "private", lang };
  const seo = ROUTE_SEO[path];
  if (seo) return { kind: "route", seo, lang: seo.lang };
  if (isBlogPath(path)) return { kind: "blog", lang: "sv" };
  return { kind: "unknown", lang };
}

const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path === "/" ? "/" : path}`);

export function buildHeadTags(pathname: string): HeadTag[] {
  const { kind, seo, lang } = classifyPath(pathname);
  const tags: HeadTag[] = [];
  const meta = (key: "name" | "property", name: string, content: string) =>
    tags.push({ tag: "meta", attrs: { [key]: name, content } });

  meta("property", "og:site_name", "Bergs Slussar Glamping");
  meta("property", "og:locale", OG_LOCALE[lang]);
  meta("name", "twitter:card", "summary_large_image");

  if (kind === "private") {
    tags.push({ tag: "title", text: "Bergs Slussar Glamping" });
    meta("name", "robots", NOINDEX);
    return tags;
  }

  if (kind === "unknown") {
    tags.push({ tag: "title", text: "Sidan hittades inte – Bergs Slussar Glamping" });
    meta("name", "robots", "noindex, follow");
    return tags;
  }

  meta("name", "robots", INDEX);

  // Bloggsidorna sätter själva titel, beskrivning, canonical och artikeldata.
  if (kind === "blog" || !seo) {
    meta("property", "og:image", OG_IMAGE);
    return tags;
  }

  const canonical = abs(seo.canonicalPath ?? seo.path);
  const image = seo.image ? abs(seo.image) : OG_IMAGE;
  tags.push({ tag: "title", text: seo.title });
  meta("name", "description", seo.description);
  tags.push({ tag: "link", attrs: { rel: "canonical", href: canonical } });
  meta("property", "og:type", seo.ogType ?? "website");
  meta("property", "og:url", canonical);
  meta("property", "og:title", seo.title);
  meta("property", "og:description", seo.description);
  meta("property", "og:image", image);
  if (!seo.image) {
    meta("property", "og:image:width", "1200");
    meta("property", "og:image:height", "630");
    meta("property", "og:image:alt", "Glampingtält vid Göta kanal, Bergs slussar");
  }
  meta("name", "twitter:title", seo.title);
  meta("name", "twitter:description", seo.description);
  meta("name", "twitter:image", image);

  if (seo.alternates) {
    for (const [hreflang, path] of Object.entries(seo.alternates)) {
      if (path) tags.push({ tag: "link", attrs: { rel: "alternate", hreflang, href: abs(path) } });
    }
  }

  const jsonLd = [...(seo.jsonLd ?? [])];
  if (seo.breadcrumb?.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: seo.breadcrumb.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: abs(item.path),
      })),
    });
  }
  for (const data of jsonLd) {
    tags.push({
      tag: "script",
      attrs: { type: "application/ld+json" },
      text: JSON.stringify(data),
    });
  }
  return tags;
}

/** Sidtitel för blogginlägg: lägg bara till varumärket om det får plats (inga avklippta ord i Google). */
export const blogTitle = (title: string) => {
  const full = `${title} | Bergs Slussar Glamping`;
  return full.length <= 65 ? full : title;
};

/** Head för ett blogginlägg (används när äldre inlägg förrenderas – nyare skrivs av redaktionsflödet). */
export function blogHeadTags(post: { slug: string; title: string; description: string; date?: string; image?: string }): HeadTag[] {
  const canonical = `${SITE_URL}/blogg/${post.slug}`;
  const title = blogTitle(post.title);
  const image = post.image ? abs(post.image) : OG_IMAGE;
  const tags: HeadTag[] = [
    { tag: "title", text: title },
    { tag: "meta", attrs: { name: "description", content: post.description } },
    { tag: "meta", attrs: { name: "robots", content: INDEX } },
    { tag: "link", attrs: { rel: "canonical", href: canonical } },
    { tag: "meta", attrs: { property: "og:site_name", content: "Bergs Slussar Glamping" } },
    { tag: "meta", attrs: { property: "og:locale", content: OG_LOCALE.sv } },
    { tag: "meta", attrs: { property: "og:type", content: "article" } },
    { tag: "meta", attrs: { property: "og:url", content: canonical } },
    { tag: "meta", attrs: { property: "og:title", content: post.title } },
    { tag: "meta", attrs: { property: "og:description", content: post.description } },
    { tag: "meta", attrs: { property: "og:image", content: image } },
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
  ];
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        image,
        inLanguage: "sv-SE",
        mainEntityOfPage: canonical,
        author: { "@type": "Organization", name: "Bergs Slussar Glamping" },
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Hem", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blogg", item: `${SITE_URL}/blogg` },
          { "@type": "ListItem", position: 3, name: post.title, item: canonical },
        ],
      },
    ],
  };
  tags.push({ tag: "script", attrs: { type: "application/ld+json" }, text: JSON.stringify(data) });
  return tags;
}

const escapeAttr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attrs = (record: Record<string, string>) =>
  Object.entries(record)
    .map(([key, value]) => ` ${key}="${escapeAttr(value)}"`)
    .join("");

/** Serialiserar taggarna till HTML (byggsteget). Markeras med data-seo så klienten kan ersätta dem. */
export function headTagsToHtml(tags: HeadTag[]): string {
  return tags
    .map((tag) => {
      if (tag.tag === "title") return `<title>${escapeText(tag.text)}</title>`;
      if (tag.tag === "script")
        return `<script data-seo${attrs(tag.attrs)}>${tag.text.replace(/</g, "\\u003c")}</script>`;
      return `<${tag.tag} data-seo${attrs(tag.attrs)}>`;
    })
    .join("\n    ");
}

const MANAGED_SELECTORS = [
  'meta[name="description"]',
  'meta[name="robots"]',
  'meta[name="googlebot"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  'link[rel="canonical"]',
  'link[rel="alternate"][hreflang]',
  'script[type="application/ld+json"]',
].join(",");

/** Ersätter alla SEO-taggar i <head> (klienten). */
export function applyHeadTags(tags: HeadTag[], lang: Lang) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.head.querySelectorAll(MANAGED_SELECTORS).forEach((element) => element.remove());
  for (const tag of tags) {
    if (tag.tag === "title") {
      document.title = tag.text;
      continue;
    }
    const element = document.createElement(tag.tag);
    for (const [key, value] of Object.entries(tag.attrs)) element.setAttribute(key, value);
    element.setAttribute("data-seo", "");
    if (tag.tag === "script") element.textContent = tag.text;
    document.head.appendChild(element);
  }
}
