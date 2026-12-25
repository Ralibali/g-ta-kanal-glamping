import { render, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { season, stayDate } from "@/data/season";
import { LanguageProvider } from "@/i18n/LanguageContext";
import HeroSection from "./HeroSection";

it.each([
  ["sv", "Första natten", "Sista natten", "Se lediga datum"],
  ["en", "First night", "Last night", "Check dates"],
  ["de", "Erste Nacht", "Letzte Nacht", "Freie Termine"],
] as const)("shows the first and last nights before the booking link in %s", (lang, first, last, action) => {
  const { container } = render(<LanguageProvider value={lang}><HeroSection /></LanguageProvider>);
  const hero = container.querySelector<HTMLElement>("#start")!;
  const booking = within(hero).getByRole("link", { name: action });
  expect(booking).toHaveAttribute("href", "#boka");

  const dates = hero.querySelectorAll("time");
  expect(dates).toHaveLength(2);
  for (const [label, night, date] of [[first, season.firstNight, dates[0]], [last, season.lastNight, dates[1]]] as const) {
    const term = within(hero).getByText(label, { selector: "dt" });
    expect(term.nextElementSibling).toContainElement(date);
    expect(date).toHaveAttribute("datetime", night);
    expect(date).toHaveTextContent(stayDate(night, lang));
    expect(date).toAppearBefore(booking);
  }

  const checkout = new Date(season.lastNight);
  checkout.setUTCDate(checkout.getUTCDate() + 1);
  expect(hero).not.toHaveTextContent(stayDate(checkout.toISOString(), lang));
});
