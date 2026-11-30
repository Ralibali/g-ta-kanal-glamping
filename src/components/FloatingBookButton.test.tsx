import { render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import FloatingBookButton from "./FloatingBookButton";

vi.mock("@/i18n/LanguageContext", () => ({ useLang: () => "sv" }));
vi.mock("@/lib/analytics", () => ({ trackEvent: vi.fn() }));

function bookingSectionAt(top: number) {
  const section = document.createElement("section");
  section.id = "boka";
  section.getBoundingClientRect = () => ({ top, bottom: top + 2000 }) as DOMRect;
  document.body.append(section);
  return section;
}

afterEach(() => {
  document.getElementById("boka")?.remove();
  vi.unstubAllGlobals();
});

describe("floating contact button", () => {
  it("steps aside on a phone while the booking form is on screen", async () => {
    vi.stubGlobal("innerWidth", 390);
    vi.stubGlobal("innerHeight", 844);
    const section = bookingSectionAt(2000);
    render(<FloatingBookButton />);
    expect(screen.getByRole("button", { name: "Kontakta oss" })).toBeInTheDocument();
    section.getBoundingClientRect = () => ({ top: 100, bottom: 2100 }) as DOMRect;
    await act(async () => window.dispatchEvent(new Event("scroll")));
    expect(screen.queryByRole("button", { name: "Kontakta oss" })).toBeNull();
  });

  it("stays on larger screens, where it does not cover the form", () => {
    vi.stubGlobal("innerWidth", 1366);
    vi.stubGlobal("innerHeight", 900);
    bookingSectionAt(100);
    render(<FloatingBookButton />);
    expect(screen.getByRole("button", { name: "Kontakta oss" })).toBeInTheDocument();
  });
});
