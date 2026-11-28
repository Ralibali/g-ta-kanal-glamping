/**
 * Ingång för förrendering vid build (scripts/prerender.mjs).
 * Renderar exakt samma komponentträd som klienten, men med StaticRouter.
 */
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { AppTree, preloadRoute } from "./App";
import { PRERENDER_PATHS, ROUTE_SEO } from "./seo/routes";
import { blogPosts } from "./data/blogPosts";

export { PRERENDER_PATHS, ROUTE_SEO };
export { buildHeadTags, headTagsToHtml, classifyPath, blogHeadTags } from "./seo/head";

/** Alla blogginlägg. Inlägg som redaktionsflödet inte redan skrivit ut förrenderas också. */
export const BLOG_POSTS = blogPosts.map((post) => ({
  slug: post.slug,
  title: post.title,
  description: post.metaDescription || post.excerpt,
  date: post.date,
  image: post.heroImage,
}));

/** Hämtar koden för alla sidor som ska förrenderas (sidorna är code-splittade). */
export const preloadAll = () =>
  Promise.all([...PRERENDER_PATHS, "/blogg/x"].map((path) => preloadRoute(path)));

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <AppTree />
    </StaticRouter>,
  );
}
