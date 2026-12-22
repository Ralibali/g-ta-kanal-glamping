import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { inSeason, searchReception } from "@/lib/reception";
import { STAYBOOST_PROPERTY_SLUG as slug } from "@/lib/booking-provider";
import GuestStaySearch from "./GuestStaySearch";

const q = { checkin: "2027-07-16", checkout: "2027-07-18", adults: 2 };
const offer = { unitId: "test", name: "Testtält", total: 3990, ...q, bookingUrl: "https://example.org/" };
const data = { adults: 2, checkedAt: "2026-12-18T16:00:00Z", currency: "SEK", exact: [offer], nearby: [] };
const search = () => searchReception(slug, q, "sv", new AbortController().signal);
function mock(value: unknown, ok = true) {
  const request = vi.fn().mockResolvedValue({ ok, json: async () => value });
  vi.stubGlobal("fetch", request);
  return request;
}
afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

describe("Gästsökning", () => {
  it("uses only the public fields and builds an independent link", async () => {
    const fetch = mock(data);
    const r = await search();
    const [url, init] = fetch.mock.calls[0];
    expect(url.href).toBe(
      "https://stayboost.se/api/stays?slug=anlaggning-c96440&checkin=2027-07-16&checkout=2027-07-18&adults=2",
    );
    expect(init).toMatchObject({
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      cache: "no-store",
    });
    const link = new URL(r.offers[0].href);
    expect(link.origin + link.pathname).toBe("https://stayboost.se/boka/anlaggning-c96440");
    expect(Object.fromEntries(link.searchParams)).toEqual({
      unit: "test",
      checkin: q.checkin,
      checkout: q.checkout,
      adults: "2",
      stay: "1",
      lang: "sv",
    });
  });
  it("keeps last checkout and rejects invalid or out of season dates", () => {
    expect(inSeason({ ...q, checkin: "2027-09-29", checkout: "2027-09-30" })).toBe(true);
    for (const checkin of ["2027-06-31", "2027-07-19", "2027-07-18", "2027-05-30"])
      expect(inSeason({ ...q, checkin })).toBe(false);
  });
  it.each([
    { adults: 1 },
    { currency: "EUR" },
    { exact: [{ ...offer, total: -1 }] },
    { exact: [{ ...offer, checkin: "2027-07-15" }] },
    { nearby: [offer], exact: [] },
  ])("rejects mismatched data %o", async (change) => {
    mock({ ...data, ...change });
    await expect(search()).rejects.toThrow();
  });
  it("filters winter alternatives without hiding the two valid dates", async () => {
    const dates = { checkin: "2027-09-29", checkout: "2027-09-30", adults: 2 };
    const nearby = [
      ["09-30", "10-01"],
      ["09-28", "09-29"],
      ["09-27", "09-28"],
    ].map(([start, end]) => ({ ...offer, checkin: "2027-" + start, checkout: "2027-" + end }));
    mock({ ...data, exact: [], nearby });
    const result = await searchReception(slug, dates, "sv", new AbortController().signal);
    expect(result.offers.map((row) => row.checkin)).toEqual(["2027-09-28", "2027-09-27"]);
  });

  it("fails closed on transport error", async () => {
    mock({}, false);
    await expect(search()).rejects.toThrow();
  });
  it("shows nearby dates independently and clears them after a change", async () => {
    const fetch = mock({
      ...data,
      exact: [],
      nearby: [{ ...offer, checkin: "2027-07-17", checkout: "2027-07-19" }],
    });
    render(<GuestStaySearch />);
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Ankomst"), { target: { value: q.checkin } });
    fireEvent.change(screen.getByLabelText("Avresa"), { target: { value: q.checkout } });
    fireEvent.click(screen.getByText("Visa pris och lediga tält"));
    expect(await screen.findByText("Andra lediga datum")).toBeTruthy();
    expect(screen.getByText(/Testtält/).getAttribute("href")).toContain("checkin=2027-07-17");
    fireEvent.change(screen.getByLabelText("Vuxna"), { target: { value: "1" } });
    expect(screen.queryByText(/Testtält/)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
