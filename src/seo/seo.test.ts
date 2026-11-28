import { describe, expect, it } from "vitest";
import { buildHeadTags, classifyPath, headTagsToHtml } from "./head";
import { PRERENDER_PATHS, ROUTE_SEO } from "./routes";
import { ROUTE_MODULES } from "@/App";
import { BUSINESS, fromPriceLabel } from "@/config/business";

const html = (path: string) => headTagsToHtml(buildHeadTags(path));

describe("central SEO configuration", () => {
  it("gives the homepage canonical, reciprocal hreflang and business data", () => {
    const head = html("/");
    expect(head).toContain('rel="canonical" href="https://goglampingsweden.se/"');
    for (const lang of ["sv", "en", "de", "x-default"]) expect(head).toContain(`hreflang="${lang}"`);
    expect(head).toContain('"postalCode":"590 77"');
    expect(head).toContain(`"checkoutTime":"${BUSINESS.checkOut}"`);
    expect(head).not.toContain("aggregateRating");
  });

  it("keeps guest, staff and unknown pages out of the index", () => {
    expect(html("/stay/abc123")).toContain("noindex");
    expect(html("/en/stay/abc123")).toContain("noindex");
    expect(html("/admin/chat")).toContain("noindex");
    expect(html("/sup")).toContain("noindex");
    expect(html("/presentkort/tack")).toContain("noindex");
    expect(html("/presentkort")).toContain("index, follow");
    expect(html("/finns-inte")).toContain('content="noindex, follow"');
    expect(html("/glamping-linkoping")).toContain("index, follow");
  });

  it("lets blog posts own their titles", () => {
    expect(classifyPath("/blogg/packlista-glamping-eget-och-ingar").kind).toBe("blog");
    expect(html("/blogg/packlista-glamping-eget-och-ingar")).not.toContain("<title>");
  });

  it("canonicalises alias routes", () => {
    expect(html("/en/book")).toContain('rel="canonical" href="https://goglampingsweden.se/en/boka"');
  });

  it("keeps titles and descriptions within search result limits", () => {
    for (const route of Object.values(ROUTE_SEO)) {
      expect(route.title.length, route.path).toBeLessThanOrEqual(70);
      expect(route.description.length, route.path).toBeLessThanOrEqual(165);
    }
  });

  it("can preload the code for every prerendered page", () => {
    for (const path of PRERENDER_PATHS) {
      expect(ROUTE_MODULES.some(([pattern]) => pattern.test(path)), path).toBe(true);
      expect(ROUTE_SEO[path].source, path).toMatch(/^src\/pages\/.+\.tsx$/);
    }
  });

  it("escapes markup inside JSON-LD", () => {
    expect(html("/")).not.toMatch(/<\/script><script/);
  });
});

describe("price label", () => {
  it("never shows an unverified number", () => {
    if (BUSINESS.fromPricePerNightSek === null) {
      expect(fromPriceLabel("sv")).toBe("Se pris för dina datum direkt");
      expect(fromPriceLabel("de")).not.toMatch(/\d/);
    } else {
      expect(fromPriceLabel("sv")).toMatch(/^Från .* kr\/natt$/);
    }
  });
});
