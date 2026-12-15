import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import App from "./App";
import NotFound from "./pages/NotFound";
import { publicPages } from "./publicPages";
import { blogPosts } from "./data/blogPosts";

export { redirects, legacyGuestPaths } from "./data/redirects";
export { siteOrigin } from "./data/lodging";
export const paths = [...Object.keys(publicPages), ...blogPosts.map(post => "/blogg/" + post.slug)];
export const lastModified = Object.fromEntries(blogPosts.map(post => ["/blogg/" + post.slug, post.updated ?? post.date]));

// Render the fallback directly. PrivateRoutes is lazy and needs a browser.
export function renderNotFound() {
  return renderToString(<HelmetProvider><StaticRouter location="/404.html"><NotFound /></StaticRouter></HelmetProvider>);
}

export function render(path: string) {
  const context: { helmet?: HelmetServerState } = {};
  const body = renderToString(<HelmetProvider context={context}><StaticRouter location={path}><App /></StaticRouter></HelmetProvider>);
  const helmet = context.helmet!;
  // Helmet prints the JSX prop name. Use the same attribute spelling as the XML sitemap.
  const links = helmet.link.toString().replace(/ hrefLang=/g, " hreflang=");
  return { body, head: [helmet.title.toString(), helmet.meta.toString(), links].join("\n"), lang: helmet.htmlAttributes.toString() };
}
