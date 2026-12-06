import { lazy, Suspense, useEffect, useState } from "react";
import { useLang, t } from "@/i18n/LanguageContext";
import { readGuestChatToken } from "@/lib/guestChatSession";
import { BOOKING_CONTACT } from "@/lib/booking-provider";

export interface ChatPanelProps {
  open: boolean;
  onClose: () => void;
}

function ChatUnavailable({ open, onClose }: ChatPanelProps) {
  const lang = useLang();
  if (!open) return null;
  return <div role="alert" className="fixed bottom-24 right-5 z-[60] max-w-[90vw] rounded-lg bg-card p-4 shadow-lg">
    <p>{t(lang, "Chatten kunde inte öppnas. Mejla värden.", "Chat could not open. Email your host.", "Der Chat konnte nicht geöffnet werden. Schreiben Sie uns per E-Mail.")}</p>
    <a href={`mailto:${BOOKING_CONTACT}`} className="underline">{BOOKING_CONTACT}</a>
    <button type="button" onClick={onClose} className="ml-4 min-h-11 underline">{t(lang, "Stäng", "Close", "Schließen")}</button>
  </div>;
}

const GuestChatPanel = lazy(() => import("./GuestChatPanel").catch(() => ({ default: ChatUnavailable })));

export default function ChatWidget() {
  const lang = useLang();
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (readGuestChatToken()) setActive(true);
    const openChat = () => {
      setActive(true);
      setOpen(true);
    };
    window.addEventListener("open-chat", openChat);
    return () => window.removeEventListener("open-chat", openChat);
  }, []);

  if (!active) return null;
  return <Suspense fallback={open && <p role="status" className="fixed bottom-24 right-5 z-[60] rounded-lg bg-card p-4 shadow-lg">
    {t(lang, "Öppnar chatten…", "Opening chat…", "Chat wird geöffnet…")}
  </p>}>
    <GuestChatPanel open={open} onClose={() => setOpen(false)} />
  </Suspense>;
}
