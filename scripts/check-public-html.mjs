// Exercise the deployable artefact, including the HTML visible with JavaScript off.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const origin = "https://goglampingsweden.se";
const read = path => readFileSync("dist/" + path, "utf8");
const { paths, redirects, privatePaths, privatePrefixes } = JSON.parse(readFileSync("dist-ssr/routing.json", "utf8"));
const xml = new JSDOM(read("sitemap.xml"), { contentType: "application/xml" }).window.document;
assert.deepEqual(Array.from(xml.querySelectorAll("loc"), tag => tag.textContent).sort(), paths.map(path => origin + path).sort());
const titles = new Set(), descriptions = new Set(), headings = new Set();
for (const path of paths) {
  const dom = new JSDOM(read(path + "/index.html"), { url: origin + path });
  const doc = dom.window.document;
  const one = selector => {
    const tags = doc.querySelectorAll(selector);
    assert.equal(tags.length, 1, path + " " + selector);
    return tags[0];
  };
  assert.equal(one('meta[name="robots"]').content, "index,follow");
  assert.equal(one('link[rel="canonical"]').href, origin + path);
  assert.equal(one('meta[property="og:url"]').content, origin + path);
  assert.equal(one("#root").dataset.page, path);
  for (const [value, seen] of [[one("title").textContent, titles], [one("h1").textContent, headings], [one('meta[name="description"]').content, descriptions]]) {
    assert(value && !seen.has(value), "Missing or duplicate metadata at " + path);
    seen.add(value);
  }
  assert.equal(doc.documentElement.lang, path.startsWith("/de") ? "de" : path.startsWith("/en") ? "en" : "sv");
  assert(doc.querySelector("h2"), "No sections on " + path);
  const text = [...doc.querySelectorAll("h1,h2,h3,h4,p,li,summary,figcaption,blockquote")].filter(node =>
    !node.closest("header,nav,footer") && !node.parentElement.closest("p,li,summary,blockquote")
  ).map(node => node.textContent).join(" ");
  if (/^\/(en|de)\/(kontakt|glamping-linkoping|bokningsvillkor|integritet)$/.test(path)) {
    assert(doc.querySelectorAll("main section").length >= 2 && doc.querySelector('main a[href^="tel:"]'));
    assert(doc.querySelector('main a[href="' + path.slice(0, 3) + '/boka"]'));
  } else assert(text.trim().split(/\s+/u).length >= 400, "Less than 400 words on " + path);
  for (const img of doc.querySelectorAll('img[src^="/"]')) assert(existsSync("dist" + img.getAttribute("src")), path + " missing image");
  const schemas = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(script => JSON.parse(script.textContent));
  if (["/", "/en", "/de"].includes(path)) {
    assert.equal(schemas.filter(s => s["@type"] === "LodgingBusiness").length, 1);
    const lodging = schemas.find(s => s["@type"] === "LodgingBusiness");
    assert.equal(lodging.checkoutTime, "11:00");
    assert.equal(lodging.potentialAction["@type"], "ReserveAction");
    const bookingRoutes = { sv: "/boka", en: "/en/boka", de: "/de/boka" };
    assert.deepEqual(Object.fromEntries(lodging.potentialAction.target.map(entry => [
      entry.inLanguage, entry.urlTemplate,
    ])), Object.fromEntries(Object.entries(bookingRoutes).map(([lang, route]) => [lang, origin + route])));
    const localBooking = bookingRoutes[doc.documentElement.lang];
    assert(doc.querySelector(`a[href="${localBooking}"]`), path + " missing visible booking link");
    assert(schemas.find(s => s["@type"] === "FAQPage").mainEntity.every(q => text.includes(q.name) && text.includes(q.acceptedAnswer.text)));
    assert.equal(doc.querySelectorAll("blockquote").length, 3);
  }
  if (path === "/" || path === "/en") {
    const fridgeHeading = path === "/" ? "Minikyl i tältet" : "Mini fridge in your tent";
    const breakfastPolicy = path === "/" ? "Vi erbjuder ingen frukost under säsongen 2027." : "We do not serve breakfast during the 2027 season.";
    const heading = [...doc.querySelectorAll("h3")].find(h => h.textContent === fridgeHeading);
    assert(heading?.nextElementSibling?.textContent.includes(breakfastPolicy), path + " missing seasonal breakfast information");
  }
  if (path === "/boende-bergs-slussar") assert.equal(doc.querySelector("h2").textContent, "Finns det hotell vid Bergs Slussar?");
  if (path === "/") for (const target of ["/glamping-i-maj", "/hostglamping"]) assert(doc.querySelector('a[href="' + target + '"]'));
  const alternates = [...doc.querySelectorAll("link[hreflang]")];
  if (["/", "/en", "/de"].includes(path) || /^\/(?:en\/|de\/)?(?:boka|kontakt|integritet|bokningsvillkor|glamping-linkoping)$/.test(path)) {
    assert.deepEqual(alternates.map(tag => tag.hreflang).sort(), ["de","en","sv","x-default"]);
    assert(alternates.every(tag => paths.includes(new URL(tag.href).pathname)));
  } else { assert.equal(alternates.length, 0); }
  for (const a of doc.querySelectorAll('a[href^="/"]')) {
    const target = new URL(a.href);
    assert(paths.includes(target.pathname) || privatePaths.includes(target.pathname), path + " links to " + target.pathname);
  }
  dom.window.close();
}
const rules = read("_redirects");
for (const [from,to] of Object.entries(redirects)) {
  assert(paths.includes(to) && !paths.includes(from));
  assert(rules.includes(from + " " + to + " 301!"));
  assert(read(from + "/index.html").includes('href="' + origin + to + '"'));
}
for (const path of [...privatePaths.map(p => p + "/index.html"), "guest.html"]) {
  const dom = new JSDOM(read(path));
  assert.equal(dom.window.document.querySelector('meta[name="robots"]').content, "noindex,nofollow");
  assert.equal(dom.window.document.getElementById("root").childElementCount, 0);
  dom.window.close();
}
for (const prefix of privatePrefixes) assert(rules.includes(prefix + "/* /guest.html 200"));
assert(!paths.includes("/overnattning-bergs-slussar"));
console.log("Verified raw HTML, links, metadata, schema and routing for " + paths.length + " public pages.");

const { preview } = await import("vite");
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  const base = "http://127.0.0.1:" + server.httpServer.address().port;
  for (const [from, to] of [...Object.entries(redirects), ["/kontakt/", "/kontakt"]]) {
    const res = await fetch(base + from, { redirect: "manual" });
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get("location"), to);
  }
  for (const path of ["/", "/glamping-linkoping", "/kontakt", "/en?ved=test"]) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200, path);
    assert((await res.text()).includes('data-page="' + path.split("?")[0] + '"'));
  }
  const guest = await fetch(base + "/stay/preview-test");
  assert.equal(guest.headers.get("x-robots-tag"), "noindex, nofollow");
  assert((await guest.text()).includes('name="robots" content="noindex,nofollow"'));
  assert.equal((await fetch(base + "/page-that-does-not-exist")).status, 404);
  console.log("Verified public, redirected, private and missing pages over HTTP.");
} finally {
  await new Promise(resolve => server.httpServer.close(resolve));
}
