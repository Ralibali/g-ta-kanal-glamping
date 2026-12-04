import { act, cleanup, fireEvent, render as renderPage, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/i18n/LanguageContext";
import BookingWidget from "./BookingWidget";
import BookingSection from "./BookingSection";
import ManageBookingSection from "./ManageBookingSection";

const config = vi.hoisted(() => ({ provider: "stayboost", slug: "example" }));
vi.mock("@/lib/booking-provider", async (original) => ({
  ...await original<typeof import("@/lib/booking-provider")>(), bookingConfig: config,
}));

beforeEach(() => { config.provider = "stayboost"; vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// The widget reads the page address, as on the site, where Stripe returns with `?payment=…`.
function render(ui: ReactElement, address = "/boka") {
  return renderPage(<MemoryRouter initialEntries={[address]}>{ui}</MemoryRouter>);
}

function getFrame() {
  return document.querySelector("iframe")!;
}

function send(iframe: HTMLIFrameElement, data: unknown, origin = "https://stayboost.se", source: MessageEventSource | null = iframe.contentWindow) {
  act(() => window.dispatchEvent(new MessageEvent("message", { origin, source, data })));
}

describe("StayBoost website integration", () => {
  it("loads the calendar without an activation click and never loads Sirvoy", () => {
    const { container } = render(<><BookingSection /><ManageBookingSection /></>);
    expect(screen.queryByRole("button", { name: "Öppna bokningsformuläret" })).toBeNull();
    expect(container.querySelector('script[src*="sirvoy"]')).toBeNull();
    expect(container.innerHTML).not.toMatch(/sirvoy/i);
    expect(screen.queryByRole("button", { name: "Visa tillgänglighet" })).not.toBeInTheDocument();
    expect(screen.getByText(/Öppna gästlänken/)).toBeInTheDocument();
    expect(container.querySelectorAll("iframe")).toHaveLength(1);
  });

  it("requires readiness from the exact StayBoost origin and the active frame", () => {
    render(<BookingWidget />);
    const iframe = getFrame();
    fireEvent.load(iframe);
    send(iframe, { type: "stayboost:ready" }, "https://stayboost.se.evil.example");
    send(iframe, { type: "stayboost:ready" }, "https://stayboost.se", window);
    send(iframe, null);
    expect(screen.getByText("Laddar bokningen…")).toBeInTheDocument();
    send(iframe, { type: "stayboost:ready" });
    expect(screen.queryByText("Laddar bokningen…")).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(20001));
    expect(screen.queryByText(/Bokningen är tillfälligt otillgänglig/)).not.toBeInTheDocument();
  });

  it("shows paused or failed booking as unavailable with a contact address", () => {
    const { container } = render(<BookingWidget />);
    const iframe = getFrame();
    send(iframe, { type: "stayboost:error" });
    expect(screen.getByRole("link", { name: "hej@goglampingsweden.se" })).toBeInTheDocument();
    expect(iframe).not.toBeVisible();
    expect(container.querySelector('script[src*="sirvoy"]')).toBeNull();
  });

  it("recovers after timeout and ignores messages from a discarded frame", () => {
    render(<BookingWidget />);
    const oldFrame = getFrame();
    const oldSource = oldFrame.contentWindow;
    act(() => vi.advanceTimersByTime(20001));
    fireEvent.click(screen.getByRole("button", { name: "Försök igen" }));
    const newFrame = document.querySelector("iframe")!;
    expect(newFrame).not.toBe(oldFrame);
    send(newFrame, { type: "stayboost:ready" }, "https://stayboost.se", oldSource);
    expect(screen.getByText("Laddar bokningen…")).toBeInTheDocument();
    send(newFrame, { type: "stayboost:ready" });
    expect(screen.queryByText("Laddar bokningen…")).not.toBeInTheDocument();
  });

  it("passes the site's language to the booking form and separate-window link", () => {
    render(<LanguageProvider value="de"><BookingWidget /></LanguageProvider>);
    expect(screen.getByTitle("Bergs Slussar Glamping buchen")).toHaveAttribute("src", "https://stayboost.se/boka/example?lang=de&embed=goglamping&returnTo=goglamping");
    expect(screen.getByTitle("Bergs Slussar Glamping buchen")).toHaveAttribute("allow", "clipboard-write");
    expect(screen.getByTitle("Bergs Slussar Glamping buchen")).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    expect(screen.getByRole("link", { name: "Buchung in einem eigenen Fenster öffnen" })).toHaveAttribute("href", "https://stayboost.se/boka/example?lang=de");
  });

  it("opens the frame on the paid booking when Stripe sends the guest back", () => {
    // jsdom has no scrolling; record which element the page brings into view.
    const scrollIntoView = vi.fn();
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
    try {
      render(<BookingSection />, "/boka?payment=paid");
      const src = new URL(getFrame().getAttribute("src")!);
      expect(src.searchParams.get("payment")).toBe("paid");
      expect(src.searchParams.get("returnTo")).toBe("goglamping");
      expect(screen.getByRole("link", { name: "Öppna bokningen i ett eget fönster" })).toHaveAttribute("href", "https://stayboost.se/boka/example?lang=sv");
      expect(scrollIntoView.mock.contexts).toEqual([document.getElementById("boka")]);
      cleanup();
      render(<BookingSection />, "/boka?payment=cancelled");
      expect(new URL(getFrame().getAttribute("src")!).searchParams.has("payment")).toBe(false);
      expect(scrollIntoView).toHaveBeenCalledTimes(2);
      cleanup();
      render(<BookingSection />, "/boka");
      expect(scrollIntoView).toHaveBeenCalledTimes(2);
    } finally {
      if (original) Object.defineProperty(Element.prototype, "scrollIntoView", original);
      else delete (Element.prototype as Partial<Element>).scrollIntoView;
    }
  });

  it("opens the paid booking on the site's prebuilt /boka page after Stripe", () => {
    // The site serves /boka as HTML built without a query. Stripe sends a paying
    // guest to /boka?payment=paid, and React takes over that HTML. Hydration
    // keeps the frame address the HTML started with, so the frame must still
    // end up on payment=paid, or the guest sees an empty form instead of the booking.
    const scrollIntoView = vi.fn();
    const original = Object.getOwnPropertyDescriptor(Element.prototype, "scrollIntoView");
    Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
    const page = document.createElement("div");
    page.innerHTML = renderToString(<StaticRouter location="/boka"><BookingSection /></StaticRouter>);
    document.body.appendChild(page);
    expect(new URL(page.querySelector("iframe")!.src).searchParams.has("payment")).toBe(false);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      act(() => {
        root = hydrateRoot(page, <MemoryRouter initialEntries={["/boka?payment=paid"]}><BookingSection /></MemoryRouter>);
      });
      // The first render matches the built HTML, so React has nothing to keep stale.
      expect(errors.mock.calls.filter(([message]) => String(message).includes("did not match"))).toEqual([]);
      const frames = page.querySelectorAll("iframe");
      expect(frames).toHaveLength(1);
      const src = new URL(frames[0].src);
      expect(src.searchParams.get("payment")).toBe("paid");
      expect(src.searchParams.get("returnTo")).toBe("goglamping");
      expect(scrollIntoView).toHaveBeenCalled();
      // The new frame is the one the page listens to.
      send(frames[0], { type: "stayboost:ready" });
      expect(screen.queryByText("Laddar bokningen…")).not.toBeInTheDocument();
    } finally {
      act(() => root?.unmount());
      page.remove();
      if (original) Object.defineProperty(Element.prototype, "scrollIntoView", original);
      else delete (Element.prototype as Partial<Element>).scrollIntoView;
    }
  });

  it("redirects only trusted checkout messages to the approved Stripe host", () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    render(<BookingWidget />);
    const iframe = getFrame();
    const url = "https://checkout.stripe.com/c/pay/cs_test_example";
    send(iframe, { type: "stayboost:checkout", url }, "https://evil.example");
    send(iframe, { type: "stayboost:checkout", url }, "https://stayboost.se", window);
    send(iframe, { type: "stayboost:checkout", url: "https://evil.example" });
    expect(assign).not.toHaveBeenCalled();
    send(iframe, { type: "stayboost:checkout", url });
    expect(assign).toHaveBeenCalledExactlyOnceWith(url);
  });

  it("counts the booking steps the frame reports, and nothing that could name a guest", () => {
    const analyticsEvent = vi.fn();
    vi.stubGlobal("analyticsEvent", analyticsEvent);
    render(<BookingWidget />);
    const iframe = getFrame();
    send(iframe, { type: "stayboost:event", name: "tents_shown", available: 3 }, "https://evil.example");
    send(iframe, { type: "stayboost:event", name: "extra_added", extra: "anna@example.se" });
    send(iframe, { type: "stayboost:event", name: "guest_details", email: "anna@example.se" });
    send(iframe, { type: "stayboost:event", name: "checkout_started", extras: "1" });
    for (const total of ["4390", -1, 0, Number.NaN, 2_000_000]) send(iframe, { type: "stayboost:event", name: "booking_paid", extras: 1, total });
    expect(analyticsEvent).not.toHaveBeenCalled();

    send(iframe, { type: "stayboost:event", name: "tents_shown", available: 2 });
    send(iframe, { type: "stayboost:event", name: "tents_shown", available: 0 });
    send(iframe, { type: "stayboost:event", name: "extra_added", extra: "Sen utcheckning" });
    send(iframe, { type: "stayboost:event", name: "checkout_started", extras: 1 });
    send(iframe, { type: "stayboost:event", name: "booking_paid", extras: 1, total: 4390, token: "0123456789abcdef01234567" });
    const common = { language: "sv", source: "stayboost" };
    expect(analyticsEvent.mock.calls).toEqual([
      ["Booking Search", { props: { ...common, product_category: "booking", result: "available" } }],
      ["Booking Search", { props: { ...common, product_category: "booking", result: "full" } }],
      ["Booking Add-on Selected", { props: { ...common, product_category: "addon", addon: "Sen utcheckning" } }],
      ["Booking Checkout Started", { props: { ...common, product_category: "booking", payment_method: "stripe", addons: "1" } }],
      ["Booking Completed", { props: { ...common, product_category: "booking", payment_method: "stripe", addons: "1", value: 4390, currency: "SEK" } }],
    ]);
  });

  it("sizes the frame to the reported content height within bounds", () => {
    render(<BookingWidget />);
    const iframe = getFrame();
    expect(iframe.style.height).toBe("1100px");
    send(iframe, { type: "stayboost:resize", height: 2310.4 });
    expect(iframe.style.height).toBe("2311px");
    send(iframe, { type: "stayboost:resize", height: 120 });
    expect(iframe.style.height).toBe("480px");
    send(iframe, { type: "stayboost:resize", height: 99_999_999 });
    expect(iframe.style.height).toBe("12000px");
    for (const height of [0, -1, "900", Number.NaN]) send(iframe, { type: "stayboost:resize", height });
    send(iframe, { type: "stayboost:resize", height: 900 }, "https://evil.example");
    expect(iframe.style.height).toBe("12000px");
  });

  it("scrolls the page to the requested place in the frame below the navigation", () => {
    const scrollTo = vi.fn();
    vi.stubGlobal("scrollTo", scrollTo);
    render(<BookingWidget />);
    const iframe = getFrame();
    vi.spyOn(iframe, "getBoundingClientRect").mockReturnValue({ top: 400, bottom: 1500, height: 1100 } as DOMRect);
    vi.spyOn(window, "scrollY", "get").mockReturnValue(1000);
    send(iframe, { type: "stayboost:scroll", top: 300 });
    expect(scrollTo).toHaveBeenCalledWith({ top: 1612, behavior: "smooth" });
    scrollTo.mockClear();
    send(iframe, { type: "stayboost:scroll", top: -5 });
    send(iframe, { type: "stayboost:scroll", top: 300 }, "https://evil.example");
    expect(scrollTo).not.toHaveBeenCalled();
    send(iframe, { type: "stayboost:scroll", top: 50_000 });
    expect(scrollTo).toHaveBeenCalledWith({ top: 2412, behavior: "smooth" });
  });

  it("reports the visible part of the frame to StayBoost only", () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    render(<BookingWidget />);
    const iframe = getFrame();
    const post = vi.spyOn(iframe.contentWindow!, "postMessage");
    vi.spyOn(iframe, "getBoundingClientRect").mockReturnValue({ top: -250, bottom: 1850, height: 2100 } as DOMRect);
    vi.stubGlobal("innerHeight", 800);
    send(iframe, { type: "stayboost:ready" });
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(frames).toHaveLength(1);
    act(() => frames.splice(0).forEach((callback) => callback(0)));
    expect(post).toHaveBeenCalledExactlyOnceWith({ type: "stayboost:viewport", top: 250, height: 800 }, "https://stayboost.se");
  });

  it("keeps the booking's total and next step at the bottom of the screen while the form is in view", () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal("innerHeight", 800);
    render(<BookingWidget />);
    const iframe = getFrame();
    const post = vi.spyOn(iframe.contentWindow!, "postMessage");
    const rect = vi.spyOn(iframe, "getBoundingClientRect");
    rect.mockReturnValue({ top: -250, bottom: 1850, height: 2100 } as DOMRect);
    const flush = () => act(() => frames.splice(0).forEach((callback) => callback(0)));
    const bar = { label: "9–12 juni · 3 nätter", total: "från 4 710 kr", action: "Visa lediga boenden" };

    send(iframe, { type: "stayboost:bar", bar });
    expect(screen.queryByRole("region", { name: "Din bokning" })).not.toBeInTheDocument();
    send(iframe, { type: "stayboost:ready" });
    flush();
    expect(screen.getByRole("region", { name: "Din bokning" })).toHaveTextContent("från 4 710 kr");

    post.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Visa lediga boenden" }));
    expect(post).toHaveBeenCalledExactlyOnceWith({ type: "stayboost:bar-action" }, "https://stayboost.se");

    // Scrolled away from the form, the bar steps aside.
    rect.mockReturnValue({ top: -1900, bottom: 200, height: 2100 } as DOMRect);
    act(() => window.dispatchEvent(new Event("scroll")));
    flush();
    expect(screen.queryByRole("region", { name: "Din bokning" })).not.toBeInTheDocument();

    rect.mockReturnValue({ top: -250, bottom: 1850, height: 2100 } as DOMRect);
    act(() => window.dispatchEvent(new Event("scroll")));
    flush();
    send(iframe, { type: "stayboost:bar", bar: { ...bar, action: "Fortsätt" } }, "https://evil.example");
    expect(screen.getByRole("button", { name: "Visa lediga boenden" })).toBeInTheDocument();
    send(iframe, { type: "stayboost:bar", bar: null });
    expect(screen.queryByRole("region", { name: "Din bokning" })).not.toBeInTheDocument();
  });

  it("shows the contact fallback for an invalid StayBoost setting", () => {
    config.provider = "unavailable";
    render(<BookingWidget />);
    expect(screen.getByText(/Bokningen är tillfälligt otillgänglig/)).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
  });
});
