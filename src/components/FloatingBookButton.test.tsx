import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/i18n/LanguageContext";
import MobileBookingBar from "./MobileBookingBar";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("mobile booking actions", () => {
  it("shares one bar between dates and chat after the hero, and steps aside for the embedded booking", () => {
    vi.stubGlobal("innerHeight", 844);
    const { container } = render(<LanguageProvider value="de">
      <section id="start" /><section id="boka" /><MobileBookingBar />
    </LanguageProvider>);
    const hero = vi.spyOn(container.querySelector("#start")!, "getBoundingClientRect");
    const booking = vi.spyOn(container.querySelector("#boka")!, "getBoundingClientRect");
    const scroll = () => act(() => window.dispatchEvent(new Event("scroll")));

    hero.mockReturnValue({ bottom: 160 } as DOMRect);
    booking.mockReturnValue({ top: 3000, bottom: 5000 } as DOMRect);
    scroll();
    expect(screen.queryByRole("link", { name: "Freie Termine" })).toBeNull();

    hero.mockReturnValue({ bottom: -10 } as DOMRect);
    scroll();
    const dates = screen.getByRole("link", { name: "Freie Termine" });
    expect(dates).toHaveAttribute("href", "#boka");
    const chat = dates.parentElement!.querySelector("button")!;
    expect(chat).toHaveAccessibleName("Kontakt aufnehmen");
    const open = vi.fn();
    window.addEventListener("open-chat", open, { once: true });
    fireEvent.click(chat);
    expect(open).toHaveBeenCalledOnce();

    booking.mockReturnValue({ top: 200, bottom: 2200 } as DOMRect);
    scroll();
    expect(dates).not.toBeInTheDocument();
    expect(chat).not.toBeInTheDocument();
  });
});
