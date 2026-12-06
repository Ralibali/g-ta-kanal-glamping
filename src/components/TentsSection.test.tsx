import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { LanguageProvider } from "@/i18n/LanguageContext";
import TentsSection from "./TentsSection";

afterEach(cleanup);

it("filters larger parties by real capacity and keeps each link on the localized calendar", () => {
  render(<MemoryRouter initialEntries={["/de"]}>
    <LanguageProvider value="de"><TentsSection /></LanguageProvider>
  </MemoryRouter>);
  expect(screen.getAllByRole("article")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Für 3–4 Gäste" }));
  expect(screen.getByRole("status")).toHaveTextContent("2 Zelte");
  expect(screen.queryByRole("heading", { name: "Lugnets yta" })).toBeNull();
  expect(screen.getByRole("link", { name: /Naturkärnan/ })).toHaveAttribute("href", "/de?talt=2#bokningskalender");
  fireEvent.click(screen.getByRole("button", { name: "Alle Zelte" }));
  expect(screen.getByRole("link", { name: /Lugnets yta/ })).toHaveAttribute("href", "/de?talt=3#bokningskalender");
});
