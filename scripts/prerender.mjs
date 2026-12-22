// Generate the production documents from the same route elements the browser uses.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";
import { build } from "vite";

const guestShells = [
  "/checkin", "/en/checkin", "/de/checkin", "/incheckad", "/en/checked-in", "/de/eingecheckt",
  "/under-vistelsen", "/during-your-stay", "/de/under-vistelsen", "/admin", "/admin/login",
  "/stad", "/cleaning", "/jobb", "/frukost", "/breakfast", "/chat", "/unsubscribe", "/sup", "/presentkort/tack",
];
const privatePrefixes = ["/stay", "/en/stay", "/de/stay", "/s", "/admin"];

async function save(path, contents) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}

function xmlText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sitemapEntry(url, lastmod, body, head) {
  const photos = new Set();
  const page = JSDOM.fragment(body);
  for (const img of page.querySelectorAll("img[src][alt]")) {
    if (!img.alt.trim() || img.closest("header,footer,nav,[aria-hidden=true]")) continue;
    const src = new URL(img.getAttribute("src"), url);
    if (src.origin === url.origin && /\.(?:jpe?g|png|webp|avif)$/i.test(src.pathname)) photos.add(src.href);
  }
  const images = [...photos].map(src => "<image:image><image:loc>" + xmlText(src) + "</image:loc></image:image>");
  const alternates = [...JSDOM.fragment(head).querySelectorAll('link[rel="alternate"][hreflang]')].map(link =>
    `<xhtml:link rel="alternate" hreflang="${xmlText(link.hreflang)}" href="${xmlText(link.href)}"/>`);
  return "<url><loc>" + xmlText(url.href) + "</loc>" +
    (lastmod ? "<lastmod>" + xmlText(lastmod) + "</lastmod>" : "") + alternates.join("") + images.join("") + "</url>";
}

export async function generate({ root, build: options, mode }) {
  const output = resolve(root, options.outDir);
  const serverDir = resolve(root, "dist-ssr");
  const template = await readFile(join(output, "index.html"), "utf8");
  await build({ root, mode, publicDir: false, build: { ssr: "src/entry-server.tsx", outDir: serverDir, emptyOutDir: true } });
  const { paths, render, renderNotFound, redirects, siteOrigin, lastModified, legacyGuestPaths } =
    await import(pathToFileURL(join(serverDir, "entry-server.js")).href + "?build=" + Date.now());
  const privatePaths = [...guestShells, ...legacyGuestPaths.filter(path => !redirects[path])];
  const privateHead = '<meta data-rh="true" name="robots" content="noindex,nofollow"><meta data-rh="true" name="referrer" content="no-referrer">';
  const shell = template.replace("<!--page-head-->", privateHead + '<title>Gästinformation | Bergs Slussar Glamping</title>');
  await save(join(output, "guest.html"), shell);
  for (const path of privatePaths) await save(join(output, path, "index.html"), shell);
  const seenTitles = new Set();
  const sitemapEntries = [];
  for (const path of paths) {
    const { body, head, lang } = render(path);
    const title = head.match(/<title[^>]*>(.*?)<\/title>/)?.[1];
    if (!title || seenTitles.has(title) || (body.match(/<h1[\s>]/g) ?? []).length !== 1 || !head.includes('href="' + siteOrigin + path + '"')) {
      throw new Error("Missing or duplicate page metadata or heading at " + path);
    }
    seenTitles.add(title);
    const html = template.replace('<html lang="sv">', "<html " + lang + ">").replace("<!--page-head-->", () => head)
      .replace('<div id="root"></div>', () => '<div id="root" data-page="' + path + '">' + body + '</div>');
    await save(join(output, path, "index.html"), html);
    sitemapEntries.push(sitemapEntry(new URL(path, siteOrigin), lastModified[path], body, head));
  }
  await save(join(output, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + sitemapEntries.join("\n") + '\n</urlset>\n');

  const apache = ["Options -MultiViews", "DirectorySlash Off", "RewriteEngine On"];
  const rules = [];
  for (const [from, to] of Object.entries(redirects)) {
    if (!paths.includes(to)) throw new Error("Missing redirect target " + to);
    apache.push("RewriteRule ^" + from.slice(1) + "/?$ " + to + " [R=301,L" + (legacyGuestPaths.includes(from) ? ",QSD" : "") + "]");
    rules.push(from + " " + to + " 301!", from + "/ " + to + " 301!");
    // Hosts without server redirects still give readers and crawlers the destination.
    await save(join(output, from, "index.html"), '<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>Sidan har flyttat</title><link rel="canonical" href="' + siteOrigin + to + '"><meta http-equiv="refresh" content="0;url=' + to + '"></head><body><a href="' + to + '">Öppna den nya sidan</a></body></html>');
  }
  apache.push('RewriteRule ^kontakt/$ /kontakt [R=301,L]', 'RewriteRule ^(?:stay|en/stay|de/stay|s|admin)(?:/.*)?$ guest.html [END]',
    'RewriteCond %{DOCUMENT_ROOT}/$1/index.html -f', 'RewriteRule ^(.+?)/?$ $1/index.html [END]',
    'RewriteRule ^$ index.html [END]', 'RewriteCond %{REQUEST_FILENAME} -f', 'RewriteRule ^ - [END]', 'ErrorDocument 404 /404.html', 'RewriteRule ^ - [R=404,L]');
  await save(join(output, ".htaccess"), apache.join("\n") + "\n");
  rules.push("/kontakt/ /kontakt 301!", ...privatePrefixes.map(prefix => prefix + "/* /guest.html 200"), "/* /404.html 404");
  await save(join(output, "_redirects"), rules.join("\n") + "\n");
  await save(join(output, "_headers"), [...privatePaths, ...privatePrefixes.map(prefix => prefix + "/*"), "/guest.html", "/404.html"].map(path =>
    path + "\n  X-Robots-Tag: noindex, nofollow\n  Referrer-Policy: no-referrer").join("\n") + "\n");
  const missing = shell.replace("Gästinformation |", "Sidan finns inte |")
    .replace('<div id="root"></div>', () => '<div id="root">' + renderNotFound() + '</div>');
  await save(join(output, "404.html"), missing);
  // Used only by the local production preview, outside the published directory.
  await save(join(serverDir, "routing.json"), JSON.stringify({ redirects, paths, privatePaths, privatePrefixes }));
  console.log("Prerendered " + paths.length + " public pages and " + Object.keys(redirects).length + " permanent redirects.");
}

export function staticPagesPlugin() {
  let config;
  return {
    name: "glamping-static-pages",
    configResolved(value) { config = value; },
    async closeBundle() {
      if (config.command === "build" && !config.build.ssr) await generate(config);
    },
    async configurePreviewServer(server) {
      const { redirects, paths, privatePaths, privatePrefixes } = JSON.parse(await readFile(resolve(config.root, "dist-ssr/routing.json"), "utf8"));
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, "http://localhost");
        const path = url.pathname.replace(/\/+$/, "") || "/";
        const target = redirects[path] || (url.pathname === "/kontakt/" ? "/kontakt" : null);
        if (target) { res.writeHead(301, { Location: target }); res.end(); return; }
        if (privatePaths.includes(path) || privatePrefixes.some(prefix => path === prefix || path.startsWith(prefix + "/"))) {
          res.setHeader("X-Robots-Tag", "noindex, nofollow");
          res.setHeader("Referrer-Policy", "no-referrer");
          req.url = "/guest.html";
        } else if (paths.includes(path)) {
          req.url = path === "/" ? "/index.html" : path + "/index.html";
        } else if (!path.split("/").pop().includes(".")) {
          res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" });
          res.end(await readFile(resolve(config.root, config.build.outDir, "404.html"))); return;
        }
        next();
      });
    },
  };
}
