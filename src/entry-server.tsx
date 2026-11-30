import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import App from "./App";
import { publicPages } from "./publicPages";
import { blogPosts } from "./data/blogPosts";

export { redirects, legacyGuestPaths } from "./data/redirects";
export { siteOrigin } from "./data/lodging";
export const paths = [...Object.keys(publicPages), ...blogPosts.map(post => "/blogg/" + post.slug)];
export const lastModified = Object.fromEntries(blogPosts.map(post => ["/blogg/" + post.slug, post.updated ?? post.date]));

export function render(path: string) {
  const context: { helmet?: HelmetServerState } = {};
  const body = renderToString(<HelmetProvider context={context}><StaticRouter location={path}><App /></StaticRouter></HelmetProvider>);
  const helmet = context.helmet!;
  return { body, head: [helmet.title, helmet.meta, helmet.link].map(tag => tag.toString()).join("\n"), lang: helmet.htmlAttributes.toString() };
}
