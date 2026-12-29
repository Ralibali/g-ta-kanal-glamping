import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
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
const now = Date.parse(data.checkedAt);
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(now);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function showSearch() {
  const view = render(<GuestStaySearch />);
  fireEvent.click(screen.getByText("Vilka tält är lediga?"));
  fireEvent.change(screen.getByLabelText("Ankomst"), { target: { value: q.checkin } });
  fireEvent.change(screen.getByLabelText("Avresa"), { target: { value: q.checkout } });
  expect(globalThis.fetch).not.toHaveBeenCalled();
  await act(async () => {
    fireEvent.click(screen.getByText("Visa pris och lediga tält"));
  });
  return view;
}

describe("Gästsökning", () => {
  it.each([
    undefined,
    null,
    "2026-12-18 16:00:00Z",
    "2026-12-18T16:00:00.001Z",
    "2026-12-18T15:59:00Z",
    "2026-12-16T16:00:00Z",
  ])("rejects unverified time %s even when there are no matches", async (checkedAt) => {
    for (const exact of [[offer], []]) {
      mock({ ...data, checkedAt, exact });
      await expect(search()).rejects.toThrow();
    }
  });
  it("uses only the remaining lifetime, preserves choices and accepts a fresh retry", async () => {
    mock({ ...data, checkedAt: "2026-12-18T15:59:00.001Z" });
    await showSearch();
    expect(screen.getByText(/Testtält/)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText(/Testtält/)).toBeNull();
    expect(screen.queryByText(/Inga lediga/)).toBeNull();
    const fetch = mock({ ...data, checkedAt: new Date().toISOString(), exact: [] });
    await act(async () => {
      fireEvent.click(screen.getByText("Sök igen"));
    });
    expect(fetch.mock.calls[0][0].searchParams.get("checkin")).toBe(q.checkin);
    expect(screen.getByText(/Inga lediga/)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.queryByText(/Inga lediga/)).toBeNull();
    expect(screen.getByText("Sök igen")).toBeTruthy();
  });
  it("discards stale nearby dates when returning to a suspended tab", async () => {
    mock({ ...data, exact: [], nearby: [{ ...offer, checkin: "2027-07-17", checkout: "2027-07-19" }] });
    await showSearch();
    expect(screen.getByText("Andra lediga datum")).toBeTruthy();
    vi.setSystemTime(now + 61_000);
    fireEvent(document, new Event("visibilitychange"));
    expect(screen.queryByText(/Testtält/)).toBeNull();
    expect(screen.getByText("Sök igen")).toBeTruthy();
  });
  it("does not render expired offers when a rerender runs before the timer", async () => {
    mock({
      ...data,
      exact: [1, 2, 3].map((number) => ({
        ...offer,
        unitId: "test-" + number,
        name: "Testtält " + number,
      })),
    });
    const view = await showSearch();
    vi.setSystemTime(now + 59_999);
    view.rerender(<GuestStaySearch />);
    expect(screen.getAllByRole("link", { name: /Testtält/ })).toHaveLength(3);

    vi.setSystemTime(now + 60_000);
    view.rerender(<GuestStaySearch />);
    expect(screen.queryAllByRole("link", { name: /Testtält/ })).toHaveLength(0);
    expect(screen.queryByText(/Pris för hela vistelsen/)).toBeNull();
    expect(screen.getByText("Sök igen")).toBeTruthy();
    expect(screen.getByLabelText("Ankomst")).toHaveValue(q.checkin);
    expect(screen.getByLabelText("Avresa")).toHaveValue(q.checkout);
    expect(screen.getByLabelText("Vuxna")).toHaveValue(String(q.adults));
  });
  it("prevents navigation after expiry even if the timer has not run", async () => {
    mock(data);
    await showSearch();
    vi.setSystemTime(now + 60_000);
    expect(fireEvent.click(screen.getByText(/Testtält/))).toBe(false);
    expect(screen.getByText("Sök igen")).toBeTruthy();
  });
  it("does not confuse a future empty search with no availability", async () => {
    mock({ ...data, exact: [], checkedAt: "2026-12-18T16:00:00.001Z" });
    await showSearch();
    expect(screen.queryByText(/Inga lediga/)).toBeNull();
    expect(screen.getByText("Sök igen")).toBeTruthy();
    expect(screen.getByText(/Bokningskalender/).getAttribute("href")).toBe("/boka");
  });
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
    await showSearch();
    expect(screen.getByText("Andra lediga datum")).toBeTruthy();
    expect(screen.getByText(/Testtält/).getAttribute("href")).toContain("checkin=2027-07-17");
    fireEvent.change(screen.getByLabelText("Vuxna"), { target: { value: "1" } });
    expect(screen.queryByText(/Testtält/)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
