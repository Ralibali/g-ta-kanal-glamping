import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PresentkortTack from "@/pages/PresentkortTack";
import { giftCard, nightFor } from "./giftCard";

describe("presentkort", () => {
  it("varje fast belopp räcker till natten som sidan lovar", () => {
    for (const { amount, adults } of giftCard.amounts) expect(amount).toBeGreaterThanOrEqual(nightFor(adults));
  });

  it("har en egen betallänk för varje val", () => {
    const urls = [...giftCard.amounts.map(({ url }) => url), giftCard.custom.url];
    expect(new Set(urls).size).toBe(4);
    for (const url of urls) expect(url).toMatch(/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/);
  });
});

describe("tacksidan", () => {
  beforeEach(() => sessionStorage.clear());

  it("räknar köpet en gång även om kunden laddar om", () => {
    const analyticsEvent = vi.fn();
    window.analyticsEvent = analyticsEvent;
    const page = <HelmetProvider><MemoryRouter initialEntries={["/presentkort/tack"]}><PresentkortTack /></MemoryRouter></HelmetProvider>;
    render(page).unmount();
    render(page);
    expect(screen.getByRole("heading", { name: "Tack för ditt köp" })).toBeTruthy();
    expect(analyticsEvent.mock.calls.filter(([name]) => name === "Add-on Purchased")).toHaveLength(1);
  });
});
