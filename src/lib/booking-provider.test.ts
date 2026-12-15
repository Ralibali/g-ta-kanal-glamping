import { describe, expect, it } from "vitest";
import {
  allowedCheckoutUrl,
  bookingBar,
  frameFillsScreen,
  frameHeight,
  frameScrollOffset,
  resolveBookingConfig,
  stayboostBookingUrl,
  stayboostManageUrl,
  stayboostNewBookingUrl,
  STAYBOOST_ADMIN_BOOKINGS_URL,
  STAYBOOST_PROPERTY_SLUG,
  visibleFrameArea,
} from "./booking-provider";

describe("StayBoost booking provider", () => {
  it("uses StayBoost by default and accepts only a plain slug override", () => {
    expect(STAYBOOST_PROPERTY_SLUG).toBe("anlaggning-c96440");
    expect(resolveBookingConfig()).toEqual({ provider: "stayboost", slug: "anlaggning-c96440" });
    expect(resolveBookingConfig("  ")).toEqual({ provider: "stayboost", slug: "anlaggning-c96440" });
    expect(resolveBookingConfig("annan-anlaggning")).toEqual({ provider: "stayboost", slug: "annan-anlaggning" });
    for (const slug of ["../../other", "example?x=1", "Example", "a--b"]) {
      expect(resolveBookingConfig(slug)).toEqual({ provider: "unavailable" });
    }
  });

  it("uses the fixed StayBoost host and the requested language", () => {
    expect(stayboostBookingUrl("example", "de")).toBe("https://stayboost.se/boka/example?lang=de&embed=goglamping&returnTo=goglamping&returnOnCancel=1");
    expect(stayboostBookingUrl("example", "sv", true, "paid")).toBe("https://stayboost.se/boka/example?lang=sv&embed=goglamping&returnTo=goglamping&returnOnCancel=1&payment=paid");
    expect(stayboostBookingUrl("example", "de", true, "cancelled", "other")).toBe("https://stayboost.se/boka/example?lang=de&embed=goglamping&returnTo=goglamping&returnOnCancel=1&payment=cancelled");
    expect(stayboostBookingUrl("example", "en", false, "cancelled")).toBe("https://stayboost.se/boka/example?lang=en");
    expect(stayboostBookingUrl("example", "en", false)).toBe("https://stayboost.se/boka/example?lang=en");
    expect(stayboostBookingUrl("example", "en", false, "paid")).toBe("https://stayboost.se/boka/example?lang=en");
  });

  it("opens a synced booking, or a new one, in StayBoost's admin", () => {
    const id = "0b6f2a4e-1d2c-4f3e-9a8b-7c6d5e4f3a2b";
    expect(STAYBOOST_ADMIN_BOOKINGS_URL).toBe("https://stayboost.se/app/bokningar");
    expect(stayboostManageUrl({ stayboost: { reference: "SB-0B6F2A4E1D", ids: [id] } })).toBe(
      `https://stayboost.se/app/bokningar?booking=${id}`,
    );
    // A Sirvoy booking with two tents opens its first stay.
    expect(
      stayboostManageUrl({ stayboost: { ids: ["1a2b3c4d-0000-4000-8000-000000000001", id] } }),
    ).toBe("https://stayboost.se/app/bokningar?booking=1a2b3c4d-0000-4000-8000-000000000001");
    expect(stayboostManageUrl({ stayboost: { ids: [id.toUpperCase()] } })).toBe(
      `https://stayboost.se/app/bokningar?booking=${id}`,
    );
    for (const raw of [
      null,
      undefined,
      "x",
      {},
      { sirvoy: { id: 1 } },
      { stayboost: null },
      { stayboost: { ids: "abc" } },
      { stayboost: { ids: [] } },
      { stayboost: { ids: ["../../app/installningar", 42, "x?create=true"] } },
    ])
      expect(stayboostManageUrl(raw)).toBeNull();
    expect(stayboostNewBookingUrl()).toBe("https://stayboost.se/app/bokningar?create=true");
  });

  it("allows only HTTPS Stripe-hosted checkout redirects without credentials", () => {
    const valid = "https://checkout.stripe.com/c/pay/cs_test_example#fidkd";
    expect(allowedCheckoutUrl(valid)).toBe(valid);
    for (const url of [undefined, {}, "/relative", "javascript:alert(1)", "http://checkout.stripe.com/c/pay/example", "https://checkout.stripe.com.evil.example/pay", "https://checkout.stripe.com@evil.example/pay", "https://user:pass@checkout.stripe.com/pay", "https://checkout.stripe.com:444/pay", "https://stripe.com/pay"]) {
      expect(allowedCheckoutUrl(url)).toBeNull();
    }
  });

  it("bounds frame heights and scroll offsets", () => {
    expect(frameHeight(700.2)).toBe(701);
    expect(frameHeight(5)).toBe(480);
    expect(frameHeight(50_000)).toBe(12000);
    for (const value of [0, -1, "700", null, Number.POSITIVE_INFINITY]) expect(frameHeight(value)).toBeNull();
    expect(frameScrollOffset(120.6, 900)).toBe(121);
    expect(frameScrollOffset(5000, 900)).toBe(900);
    for (const value of [-1, "10", Number.NaN]) expect(frameScrollOffset(value, 900)).toBeNull();
  });

  it("computes the visible part of the frame", () => {
    expect(visibleFrameArea({ top: 100, bottom: 2000 }, 800)).toEqual({ top: 0, height: 700 });
    expect(visibleFrameArea({ top: -600, bottom: 1400 }, 800)).toEqual({ top: 600, height: 800 });
    expect(visibleFrameArea({ top: -1900, bottom: 100 }, 800)).toEqual({ top: 1900, height: 100 });
    expect(visibleFrameArea({ top: 900, bottom: 2000 }, 800)).toBeNull();
    expect(visibleFrameArea({ top: -2100, bottom: -100 }, 800)).toBeNull();
  });

  it("accepts only short plain texts for the booking bar", () => {
    const bar = { label: "9–12 juni · 3 nätter", total: "från 4 710 kr", action: "Visa lediga boenden" };
    expect(bookingBar(bar)).toEqual(bar);
    expect(bookingBar({ ...bar, extra: "<b>x</b>" })).toEqual(bar);
    for (const value of [null, "text", 5, [], { ...bar, total: "" }, { ...bar, action: 7 }, { ...bar, label: "x".repeat(121) }]) {
      expect(bookingBar(value)).toBeNull();
    }
  });

  it("keeps the booking bar to when the form fills much of the screen", () => {
    expect(frameFillsScreen({ height: 800 }, 800)).toBe(true);
    expect(frameFillsScreen({ height: 320 }, 800)).toBe(true);
    expect(frameFillsScreen({ height: 319 }, 800)).toBe(false);
    expect(frameFillsScreen(null, 800)).toBe(false);
  });
});
