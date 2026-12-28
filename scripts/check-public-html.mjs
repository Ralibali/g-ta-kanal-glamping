// Exercise the deployable artefact, including the HTML visible with JavaScript off.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const origin = "https://goglampingsweden.se";
const read = path => readFileSync("dist/" + path, "utf8");
const { paths, redirects, privatePaths, privatePrefixes } = JSON.parse(readFileSync("dist-ssr/routing.json", "utf8"));
const xml = new JSDOM(read("sitemap.xml"), { contentType: "application/xml" }).window.document;
const sitemapNS = "http://www.sitemaps.org/schemas/sitemap/0.9";
const imageNS = "http://www.google.com/schemas/sitemap-image/1.1";
const xhtmlNS = "http://www.w3.org/1999/xhtml";
const sitemapAlternates = new Map([...xml.getElementsByTagNameNS(sitemapNS, "url")].map(entry => [
  entry.getElementsByTagNameNS(sitemapNS, "loc")[0].textContent,
  [...entry.getElementsByTagNameNS(xhtmlNS, "link")].map(link =>
    [link.getAttribute("rel"), link.getAttribute("hreflang"), link.getAttribute("href")]),
]));
const sitemapPhotos = new Map([...xml.getElementsByTagNameNS(sitemapNS, "url")].map(entry => [
  entry.getElementsByTagNameNS(sitemapNS, "loc")[0].textContent,
  [...entry.getElementsByTagNameNS(imageNS, "loc")].map(tag => tag.textContent),
]));
assert.equal(xml.getElementsByTagNameNS(sitemapNS, "url").length, paths.length);
assert.deepEqual([...sitemapPhotos.keys()].sort(), paths.map(path => origin + path).sort());
const titles = new Set(), descriptions = new Set(), headings = new Set();
for (const path of paths) {
  const dom = new JSDOM(read(path + "/index.html"), { url: origin + path });
  const doc = dom.window.document;
  const one = selector => {
    const tags = doc.querySelectorAll(selector);
    assert.equal(tags.length, 1, path + " " + selector);
    return tags[0];
  };
  const main = one("main");
  assert.equal(one(".canal-skip").getAttribute("href"), "#" + main.id, path + " skip link");
  assert(doc.querySelector("footer"), path + " missing footer");
  for (const selector of ['link[rel="icon"][type="image/svg+xml"]', 'link[rel="apple-touch-icon"]']) {
    const icon = one(selector);
    assert(existsSync("dist" + new URL(icon.href).pathname), path + " missing icon file");
  }
  assert.equal(one('meta[name="robots"]').content, "index,follow,max-image-preview:large");
  assert.equal(one('link[rel="canonical"]').href, origin + path);
  assert.equal(one('meta[property="og:url"]').content, origin + path);
  assert.equal(one("#root").dataset.page, path);
  for (const [value, seen] of [[one("title").textContent, titles], [one("h1").textContent, headings], [one('meta[name="description"]').content, descriptions]]) {
    assert(value && !seen.has(value), "Missing or duplicate metadata at " + path);
    seen.add(value);
  }
  assert.equal(doc.documentElement.lang, path.startsWith("/de") ? "de" : path.startsWith("/en") ? "en" : "sv");
  assert(doc.querySelector("h2"), "No sections on " + path);
  if (!path.startsWith("/en") && !path.startsWith("/de")) assert(one("title").textContent.length <= 75, path + " title too long");
  const text = [...doc.querySelectorAll("h1,h2,h3,h4,p,li,summary,figcaption,blockquote")].filter(node =>
    !node.closest("header,nav,footer") && !node.parentElement.closest("p,li,summary,blockquote")
  ).map(node => node.textContent).join(" ");
  if (/^\/(en|de)\/(kontakt|glamping-linkoping|bokningsvillkor|integritet)$/.test(path)) {
    assert(doc.querySelectorAll("main section").length >= 2 && doc.querySelector('main a[href^="tel:"]'));
    assert(doc.querySelector('main a[href="' + path.slice(0, 3) + '/boka"]'));
  } else assert(text.trim().split(/\s+/u).length >= 400, "Less than 400 words on " + path);
  for (const img of doc.querySelectorAll('img[src^="/"]')) assert(existsSync("dist" + img.getAttribute("src")), path + " missing image");
  const photos = sitemapPhotos.get(origin + path);
  const visiblePhotos = new Set([...doc.images].filter(img => img.alt.trim()).map(img => img.src));
  assert.equal(photos.length, new Set(photos).size, path + " duplicate photo in sitemap");
  for (const photo of photos) {
    assert(visiblePhotos.has(photo) && new URL(photo).origin === origin, path + " sitemap photo missing from page");
    assert(existsSync("dist" + new URL(photo).pathname), path + " missing photo file");
  }
  const shareImage = one('meta[property="og:image"]').content;
  assert.equal(shareImage, one('meta[name="twitter:image"]').content);
  assert.equal(one('meta[name="twitter:card"]').content, "summary_large_image");
  assert.equal(new URL(shareImage).origin, origin);
  assert(existsSync("dist" + new URL(shareImage).pathname), path + " missing social preview");
  const schemas = [...doc.querySelectorAll('script[type="application/ld+json"]')].map(script => JSON.parse(script.textContent));
  const visible = main.textContent.replace(/\s+/gu, " ");
  const copy = [visible, one('meta[name="description"]').content].join(" ");
  assert(!/(?:\b700 (?:kr|SEK)|SEK 700\b|1[ .,]295 (?:kr|SEK)|SEK 1,295|info@auroramedia\.se|påglamping|påhej@)/i.test(copy), "Stale public copy at " + path);
  if (["/", "/en", "/de"].includes(path) || /\/(boka|bokningsvillkor)$/.test(path)) {
    const prices = one("#priser").textContent.replace(/[\s.,]/gu, "");
    for (const amount of [995, 1995, 2895, 3495, 1495, 2295, 3195, 3795, 2195, 2695, 3595, 4195, 329, 499, 399]) {
      assert(prices.includes(String(amount)), path + " missing price " + amount);
    }
    assert.equal((prices.match(/400/g) ?? []).length, 2, path + " early / late fees");
    assert.equal(doc.querySelectorAll("#priser dt").length, 6);
    const feeNotice = {
      sv: "Avgiften för avbokningsskyddet återbetalas aldrig.",
      en: "The cancellation protection fee is never refunded.",
      de: "Die Gebühr für den Stornoschutz wird nie erstattet.",
    }[doc.documentElement.lang];
    assert(one("#priser").textContent.includes(feeNotice), path + " missing protection fee condition");
    if (path.endsWith("/bokningsvillkor")) {
      assert.equal(visible.split(feeNotice).length, 3, path + " missing condition in cancellation terms");
      assert(visible.includes("559272-0220") && visible.includes("Oscars Slussar 2") && visible.includes("585 78"));
      assert(main.querySelector('a[href^="https://www.arn.se/"]'));
      assert(main.querySelector('a[href="tel:+46722254993"]'));
    }
  }
  if (path === "/glamping-i-maj") {
    assert(visible.includes("31 maj 2027") && visible.includes("vinterstängda") && !visible.includes("1 december 2026"));
  }
  if (["/", "/en", "/de"].includes(path)) {
    assert(photos.length >= 3, path + " missing tent photography in sitemap");
    assert.equal(schemas.filter(s => s["@type"] === "LodgingBusiness").length, 1);
    const lodging = schemas.find(s => s["@type"] === "LodgingBusiness");
    assert.equal(lodging.checkoutTime, "11:00");
    assert.deepEqual(lodging.containsPlace.map(place => place.occupancy.maxValue), [4, 4, 2]);
    assert.deepEqual(lodging.makesOffer.map(offer => offer.price), [995, 1995, 2895, 3495]);
    assert(lodging.makesOffer.every(offer => offer.priceCurrency === "SEK" && offer.availabilityEnds === "2027-09-29"));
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
  if (path.startsWith("/blogg/")) {
    const article = schemas.find(schema => schema["@type"] === "BlogPosting");
    assert.equal(shareImage, article.image, path + " wrong article preview");
    assert(photos.includes(shareImage), path + " article photo absent from sitemap");
  }
  if (path === "/" || path === "/en") {
    const fridgeHeading = path === "/" ? "Minikyl i tältet" : "Mini fridge in your tent";
    const breakfastPolicy = path === "/" ? "Vi erbjuder ingen frukost under säsongen 2027." : "We do not serve breakfast during the 2027 season.";
    const heading = [...doc.querySelectorAll("h3")].find(h => h.textContent === fridgeHeading);
    assert(heading?.nextElementSibling?.textContent.includes(breakfastPolicy), path + " missing seasonal breakfast information");
  }
  if (["/boka", "/en/boka", "/de/boka", "/boende-bergs-slussar", "/glamping-linkoping"].includes(path)) {
    const table = one("main table#tent-comparison");
    assert(table.caption?.textContent.trim(), path + " missing tent table caption");
    assert.equal(table.querySelectorAll('thead th[scope="col"]').length, 3);
    const rows = [...table.querySelectorAll("tbody tr")];
    const names = ["Sjöbrisretreatet", "Naturkärnan", "Lugnets yta"];
    const sofaBed = { sv: "bäddsoffa", en: "sofa bed", de: "Schlafsofa" }[doc.documentElement.lang];
    assert.deepEqual(rows.map(row => row.cells[1].textContent.trim()), ["4", "4", "2"]);
    rows.forEach((row, index) => {
      const header = row.querySelector('th[scope="row"]');
      assert(header?.textContent.includes(names[index]), path + " missing tent name");
      assert(header.querySelector("img")?.alt.includes(names[index]), path + " missing tent photo");
      assert.equal(row.cells[2].textContent.includes(sofaBed), index < 2);
    });
    if (path.endsWith("/boka")) {
      assert(doc.querySelector('#boka a[href="#talten"]') && doc.querySelector('#talten a[href="#boka"]'));
    }
  }
  if (path === "/boende-bergs-slussar") {
    const order = [...doc.querySelectorAll("main h2")].map(h => h.textContent);
    assert.equal(order[0], "Vilket tält passar ert sällskap?");
    assert(order.includes("Finns det hotell vid Bergs Slussar?"));
  }
  if (path === "/") for (const target of ["/glamping-i-maj", "/hostglamping"]) assert(doc.querySelector('a[href="' + target + '"]'));
  const alternates = [...doc.querySelectorAll("link[hreflang]")];
  assert.deepEqual(sitemapAlternates.get(origin + path), alternates.map(tag => [tag.rel, tag.hreflang, tag.href]), path + " sitemap alternates");
  if (["/", "/en", "/de"].includes(path) || /^\/(?:en\/|de\/)?(?:boka|kontakt|integritet|bokningsvillkor|glamping-linkoping)$/.test(path)) {
    assert.deepEqual(alternates.map(tag => tag.hreflang).sort(), ["de","en","sv","x-default"]);
    const topic = path.replace(/^\/(en|de)(?=\/|$)/, "").replace(/^\/$/, "");
    for (const tag of alternates) {
      const prefix = ["sv", "x-default"].includes(tag.hreflang) ? "" : "/" + tag.hreflang;
      assert.equal(tag.rel, "alternate");
      assert.equal(tag.href, origin + ((prefix + topic) || "/"), path + " " + tag.hreflang);
      assert(paths.includes(new URL(tag.href).pathname));
    }
  } else { assert.equal(alternates.length, 0); }
  for (const a of doc.querySelectorAll('a[href^="/"]')) {
    const target = new URL(a.href);
    if (target.origin === origin && target.pathname.startsWith("/assets/")) {
      assert(existsSync("dist" + target.pathname), path + " links to missing asset " + target.pathname);
      continue;
    }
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
  for (const path of ["/finnsinte123", "/blogg/okand-artikel", "/en/unknown"]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404, path);
    const doc = JSDOM.fragment(await response.text());
    assert.equal(doc.querySelector('meta[name="robots"]').content, "noindex,nofollow");
    assert(doc.querySelector('nav a[href="/"]') && doc.querySelector('main a[href="/boka"]'));
    assert(!doc.querySelector('link[rel="canonical"]'));
  }
  console.log("Verified public, redirected, private and missing pages over HTTP.");
} finally {
  await new Promise(resolve => server.httpServer.close(resolve));
}
