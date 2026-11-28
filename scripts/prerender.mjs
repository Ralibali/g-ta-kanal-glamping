/**
 * Förrenderar webbplatsens publika sidor till riktig HTML efter `vite build`.
 *
 * Varför: utan detta får sökmotorer, AI-sökmotorer och länkförhandsvisningar
 * (Facebook, Messenger, WhatsApp) ett tomt JS-skal med startsidans titel på
 * varje sida. Nu får varje adress sin egen titel, beskrivning, canonical,
 * hreflang, Open Graph, JSON-LD och hela sidans text i HTML:en.
 *
 * Så fungerar det:
 *  1. src/entry-server.tsx byggs med Vite SSR till .prerender/
 *  2. Varje adress i PRERENDER_PATHS (src/seo/routes.ts) renderas med React.
 *  3. Resultatet skrivs till dist/<adress>/index.html. Klienten hydrerar sidan.
 *
 * Säkerhet: ett fel här stoppar aldrig produktionsbygget – sajten fungerar då
 * som tidigare (vanlig SPA). Med PRERENDER_STRICT=1 (GitHub Actions) avbryts
 * bygget i stället, så att fel upptäcks i PR:en innan de når Lovable.
 */
import { build } from "vite";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const STRICT = process.env.PRERENDER_STRICT === "1";
const DIST = "dist";
const OUT = ".prerender";
const problems = [];

const stripSeoTags = (html) =>
  html
    .replace(/<title>[\s\S]*?<\/title>\s*/gi, "")
    .replace(/<meta[^>]+(?:name|property)=["'](?:description|robots|googlebot|og:[^"']+|twitter:[^"']+)["'][^>]*>\s*/gi, "")
    .replace(/<link[^>]+rel=["'](?:canonical|alternate)["'][^>]*>\s*/gi, "")
    .replace(/<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "")
    .replace(/<noscript>[\s\S]*?<\/noscript>\s*/gi, "");

// Visar animerat innehåll (framer-motion/ScrollReveal startar med opacity 0) även utan JavaScript.
const NOSCRIPT_STYLE =
  '<noscript><style>#root [style*="opacity:0"],#root .opacity-0{opacity:1!important;transform:none!important}</style></noscript>';

// dist/index.html är också reservsida för gäst-/adminadresser. Dölj startsidans innehåll där tills React renderat rätt sida.
const fallbackGuard = (routePath) =>
  `<script>(function(){var p=location.pathname.replace(/\\/+$/,"")||"/";if(p!==${JSON.stringify(routePath)})document.documentElement.setAttribute("data-spa-fallback","")})()</script>` +
  "<style>html[data-spa-fallback] #root{display:none}</style>";

/** Sidans JS-filer (och deras beroenden) ur Vites manifest → <link rel="modulepreload">. */
function modulePreloads(manifest, source, template = "") {
  if (!manifest || !source || !manifest[source]) return "";
  const files = new Set();
  const visit = (key) => {
    const entry = manifest[key];
    if (!entry || entry.isEntry) return;
    if (files.has(entry.file)) return;
    files.add(entry.file);
    (entry.imports || []).forEach(visit);
  };
  visit(source);
  return [...files]
    .filter((file) => !template.includes(`/${file}"`))
    .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`)
    .join("\n    ");
}

// Obs: ersättningar görs med funktioner – annars tolkas "$$", "$&" m.fl. i innehållet som mönster.
function pageHtml(template, routePath, appHtml, headHtml, lang) {
  let html = stripSeoTags(template);
  html = html.replace(/<html[^>]*>/i, () => `<html lang="${lang}">`);
  html = html.replace(/<head>/i, () => `<head>\n    ${fallbackGuard(routePath)}`);
  html = html.replace("</head>", () => `    ${headHtml}\n    ${NOSCRIPT_STYLE}\n  </head>`);
  if (!html.includes('<div id="root"></div>')) throw new Error('Mallen saknar <div id="root"></div>');
  return html.replace('<div id="root"></div>', () => `<div id="root" data-prerendered-path="${routePath}">${appHtml}</div>`);
}

function validate(routePath, appHtml, headHtml) {
  const h1 = (appHtml.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${routePath}: ${h1} st <h1> (ska vara exakt 1)`);
  if (appHtml.length < 3000) problems.push(`${routePath}: misstänkt kort HTML (${appHtml.length} tecken)`);
  if (!/<title>[^<]{10,}<\/title>/.test(headHtml)) problems.push(`${routePath}: saknar titel`);
  if (!/rel="canonical"/.test(headHtml)) problems.push(`${routePath}: saknar canonical`);
  if (/undefined|\[object Object\]/.test(headHtml)) problems.push(`${routePath}: trasig head-data`);
}

async function main() {
  process.env.NODE_ENV = "production";
  const template = await readFile(path.join(DIST, "index.html"), "utf8");
  const manifestFile = path.join(DIST, ".vite", "manifest.json");
  const manifest = JSON.parse(await readFile(manifestFile, "utf8").catch(() => "null"));

  await build({
    configFile: "vite.config.ts",
    mode: "production",
    logLevel: "warn",
    build: {
      ssr: "src/entry-server.tsx",
      outDir: OUT,
      emptyOutDir: true,
      copyPublicDir: false,
      minify: false,
      sourcemap: false,
      rollupOptions: { output: { entryFileNames: "entry-server.mjs", format: "es" } },
    },
  });

  const server = await import(pathToFileURL(path.resolve(OUT, "entry-server.mjs")).href);
  await server.preloadAll();
  const paths = [...server.PRERENDER_PATHS].sort((a, b) => (a === "/" ? 1 : b === "/" ? -1 : 0));
  let written = 0;

  for (const routePath of paths) {
    try {
      const appHtml = server.render(routePath);
      const preloads = modulePreloads(manifest, server.ROUTE_SEO[routePath]?.source, template);
      const headHtml = server.headTagsToHtml(server.buildHeadTags(routePath)) + (preloads ? `\n    ${preloads}` : "");
      const { lang } = server.classifyPath(routePath);
      validate(routePath, appHtml, headHtml);
      const html = pageHtml(template, routePath, appHtml, headHtml, lang);
      const file = routePath === "/" ? path.join(DIST, "index.html") : path.join(DIST, routePath, "index.html");
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, html);
      written += 1;
    } catch (error) {
      problems.push(`${routePath}: ${error?.message ?? error}`);
      console.error(`[prerender] ${routePath} kunde inte förrenderas`, error);
    }
  }

  // Äldre blogginlägg som redaktionsflödet (generate-editorial.mjs) inte skriver ut.
  // Utan detta får de startsidans reserv-HTML (med startsidans canonical) för sökmotorer utan JavaScript.
  let blogWritten = 0;
  for (const post of server.BLOG_POSTS) {
    const routePath = `/blogg/${post.slug}`;
    const file = path.join(DIST, "blogg", post.slug, "index.html");
    if (existsSync(file)) continue;
    try {
      const appHtml = server.render(routePath);
      const preloads = modulePreloads(manifest, "src/pages/BlogPost.tsx", template);
      const headHtml = server.headTagsToHtml(server.blogHeadTags(post)) + (preloads ? `\n    ${preloads}` : "");
      validate(routePath, appHtml, headHtml);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, pageHtml(template, routePath, appHtml, headHtml, "sv"));
      blogWritten += 1;
    } catch (error) {
      problems.push(`${routePath}: ${error?.message ?? error}`);
    }
  }
  if (blogWritten) console.log(`[prerender] ${blogWritten} äldre blogginlägg förrenderade.`);

  await rm(OUT, { recursive: true, force: true });
  await rm(path.join(DIST, ".vite"), { recursive: true, force: true });
  console.log(`[prerender] ${written}/${paths.length} sidor förrenderade.`);
  if (problems.length) {
    console.warn(`[prerender] ${problems.length} varning(ar):\n - ${problems.join("\n - ")}`);
    if (STRICT) process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error("[prerender] Förrenderingen avbröts – sajten byggs som vanlig SPA.", error);
    await rm(OUT, { recursive: true, force: true }).catch(() => {});
    process.exit(STRICT ? 1 : 0);
  });
