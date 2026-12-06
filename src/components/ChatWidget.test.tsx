import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { guestChatTokenKey } from "@/lib/guestChatSession";
import ChatWidget from "./ChatWidget";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

afterEach(() => {
  cleanup();
  localStorage.clear();
  rpc.mockReset();
});

function openChat() {
  act(() => { window.dispatchEvent(new Event("open-chat")); });
}

it("opens on the first request and retains an unsent message when reopened", async () => {
  render(<LanguageProvider value="en"><ChatWidget /></LanguageProvider>);
  expect(screen.queryByRole("dialog")).toBeNull();
  openChat();
  await screen.findByRole("dialog", { name: "Chat with Bergs Slussar Glamping" });
  fireEvent.change(screen.getByPlaceholderText("Type your message..."), { target: { value: "Arriving by bike" } });
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  openChat();
  expect(screen.getByPlaceholderText("Type your message...")).toHaveValue("Arriving by bike");
  expect(rpc).not.toHaveBeenCalled();
});

it("silently restores an existing visitor conversation and shows it on first open", async () => {
  localStorage.setItem(guestChatTokenKey, "saved-token");
  rpc.mockResolvedValue({ data: {
    conversation: { id: "conversation" },
    messages: [{ id: "message", sender: "admin", body: "We received your message." }],
  } });
  render(<LanguageProvider value="en"><ChatWidget /></LanguageProvider>);
  await waitFor(() => expect(rpc).toHaveBeenCalledWith("get_chat_by_token", { p_token: "saved-token" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  openChat();
  const dialog = await screen.findByRole("dialog", { name: "Chat with Bergs Slussar Glamping" });
  expect(await within(dialog).findByText("We received your message.")).toBeInTheDocument();
});

it("keeps the saved conversation token when the restore request is unavailable", async () => {
  localStorage.setItem(guestChatTokenKey, "saved-token");
  rpc.mockResolvedValue({ data: null, error: { message: "Offline" } });
  render(<LanguageProvider value="en"><ChatWidget /></LanguageProvider>);
  await waitFor(() => expect(rpc).toHaveBeenCalledOnce());
  expect(localStorage.getItem(guestChatTokenKey)).toBe("saved-token");
});
