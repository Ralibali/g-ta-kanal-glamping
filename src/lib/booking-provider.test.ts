import { describe, expect, it } from "vitest";
import {
  allowedCheckoutUrl,
  frameHeight,
  frameScrollOffset,
  resolveBookingConfig,
  stayboostBookingUrl,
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
    expect(stayboostBookingUrl("example", "de")).toBe("https://stayboost.se/boka/example?lang=de&embed=goglamping");
    expect(stayboostBookingUrl("example", "en", false)).toBe("https://stayboost.se/boka/example?lang=en");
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
});
