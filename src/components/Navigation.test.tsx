import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { redirects } from "@/data/redirects";
import { LanguageProvider } from "@/i18n/LanguageContext";
import NotFound from "@/pages/NotFound";
import Footer from "./Footer";
import Navbar from "./Navbar";

afterEach(cleanup);

describe("public navigation", () => {
  it.each([
    ["sv", "", "Öppna meny", "Blogg och guider"],
    ["en", "/en", "Open menu", "Blog and guides (in Swedish)"],
    ["de", "/de", "Menü öffnen", "Blog und Reiseführer (auf Schwedisch)"],
  ] as const)("links the mobile menu and footer to the published guides in %s", (lang, prefix, toggle, label) => {
    render(<MemoryRouter initialEntries={[prefix || "/"]}>
      <LanguageProvider value={lang}><Navbar /><Footer /></LanguageProvider>
    </MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: toggle }));
    const guides = screen.getAllByRole("link", { name: label });
    expect(guides).toHaveLength(2);
    for (const link of guides) {
      expect(link).toHaveAttribute("href", "/blogg");
      expect(link).toHaveAttribute("hreflang", "sv");
    }
    const footer = screen.getByRole("contentinfo");
    expect(footer.querySelector(`a[href="${prefix}/glamping-linkoping"]`)).toBeInTheDocument();
    for (const topic of ["glamping-vreta-kloster", "boende-gota-kanal", "glamping-gota-kanal", "glamping-ostergotland"]) {
      expect(Boolean(footer.querySelector(`a[href="/${topic}"]`))).toBe(lang === "sv");
    }
  });

  it.each(["", "/en", "/de"])("offers local home, booking and contact links on %s/404", prefix => {
    render(<HelmetProvider><MemoryRouter initialEntries={[prefix + "/404"]}><NotFound /></MemoryRouter></HelmetProvider>);
    const main = within(screen.getByRole("main"));
    expect(main.getAllByRole("link").map(link => link.getAttribute("href"))).toEqual([
      prefix + "/boka", prefix || "/", prefix + "/kontakt",
    ]);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("recovers old blog and translated guide URLs without redirect chains", () => {
    expect(redirects["/blog"]).toBe("/blogg");
    for (const prefix of ["/en", "/de"]) {
      for (const page of ["/blogg", "/glamping-gota-kanal", "/glamping-ostergotland"]) {
        expect(redirects[prefix + page]).toBe(page);
        expect(redirects[page]).toBeUndefined();
      }
    }
  });
});
