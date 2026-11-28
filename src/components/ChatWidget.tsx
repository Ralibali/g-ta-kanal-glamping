import { useEffect, useRef, useState } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";

const STORAGE_KEY = "bsg_chat_token";
const SITE_URL = "https://goglampingsweden.se";

// Supabase hämtas först när chatten faktiskt används – inte på varje sidvisning.
const loadSupabase = () => import("@/integrations/supabase/client").then((module) => module.supabase);

interface Message {
  id: string;
  conversation_id: string;
  sender: "visitor" | "admin";
  body: string;
  created_at: string;
}

interface Conversation {
  id: string;
  visitor_name: string;
  visitor_email: string;
  visitor_token: string;
}

type ChatData = { conversation?: Conversation; messages?: Message[] } | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateStart(form: { name: string; email: string; message: string }) {
  const name = form.name.trim();
  const email = form.email.trim();
  const message = form.message.trim();
  const valid = name.length >= 1 && name.length <= 100 && EMAIL_PATTERN.test(email) && email.length <= 255 && message.length >= 1 && message.length <= 4000;
  return valid ? { name, email, message } : null;
}

function genToken() {
  const arr = new Uint8Array(24);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

const COPY = {
  sv: {
    dialog: "Chatt med Bergs Slussar Glamping",
    title: "Chatta med oss",
    reply: "Vi svarar inom 24 timmar",
    close: "Stäng",
    intro: "Skriv ett meddelande så svarar vi på mejl och här i chatten.",
    name: "Ditt namn",
    email: "Din e-post",
    message: "Skriv ditt meddelande...",
    send: "Skicka",
    fill: "Fyll i namn, e-post och meddelande.",
    wrong: "Något gick fel. Försök igen.",
    notSent: "Kunde inte skicka meddelandet.",
    draft: "Skriv ett meddelande...",
  },
  en: {
    dialog: "Chat with Bergs Slussar Glamping",
    title: "Chat with us",
    reply: "We reply within 24 hours",
    close: "Close",
    intro: "Send us a message — we reply by email and right here in the chat.",
    name: "Your name",
    email: "Your email",
    message: "Type your message...",
    send: "Send",
    fill: "Please fill in name, email and message.",
    wrong: "Something went wrong. Please try again.",
    notSent: "Couldn't send message.",
    draft: "Type a message...",
  },
  de: {
    dialog: "Chat mit Bergs Slussar Glamping",
    title: "Schreiben Sie uns",
    reply: "Wir antworten innerhalb von 24 Stunden",
    close: "Schließen",
    intro: "Schreiben Sie uns – wir antworten per E-Mail und hier im Chat.",
    name: "Ihr Name",
    email: "Ihre E-Mail",
    message: "Ihre Nachricht...",
    send: "Senden",
    fill: "Bitte Name, E-Mail und Nachricht ausfüllen.",
    wrong: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
    notSent: "Nachricht konnte nicht gesendet werden.",
    draft: "Nachricht schreiben...",
  },
};

const ChatWidget = () => {
  const lang = useLang();
  const t = COPY[lang];

  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Återställ en pågående konversation (bara om besökaren redan har chattat).
  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEY);
    if (!token) return;
    loadSupabase().then(async (supabase) => {
      const { data } = await supabase.rpc("get_chat_by_token", { p_token: token });
      const chat = data as ChatData;
      if (chat?.conversation) {
        setConversation(chat.conversation);
        setMessages(chat.messages ?? []);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    });
  }, []);

  // Hämta nya meddelanden var 4:e sekund när chatten är öppen (besökare kan inte använda realtime).
  useEffect(() => {
    if (!conversation) return;
    const token = localStorage.getItem(STORAGE_KEY);
    if (!token) return;
    let cancelled = false;
    const tick = async () => {
      const supabase = await loadSupabase();
      const { data } = await supabase.rpc("get_chat_by_token", { p_token: token });
      const chat = data as ChatData;
      if (cancelled || !chat?.messages) return;
      const next = chat.messages;
      setMessages((prev) => (prev.length === next.length ? prev : next));
    };
    const interval = setInterval(tick, open ? 4000 : 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [conversation, open]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  // Öppna chatten via globalt event ("Kontakta oss"-knappar, presentkort m.m.). Kan förifylla meddelandet.
  useEffect(() => {
    const handler = (event: Event) => {
      const prefill = (event as CustomEvent<{ message?: string }>).detail?.message;
      if (prefill) setForm((current) => (current.message ? current : { ...current, message: prefill }));
      setOpen(true);
    };
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, []);

  const notifyOwner = (convo: Pick<Conversation, "visitor_name" | "visitor_email">, messageId: string, body: string) => {
    loadSupabase()
      .then((supabase) =>
        supabase.functions.invoke("send-transactional-email", {
          body: {
            templateName: "chat-notification",
            recipientEmail: "info@auroramedia.se",
            idempotencyKey: `chat-notify-${messageId}`,
            templateData: {
              visitorName: convo.visitor_name,
              visitorEmail: convo.visitor_email,
              messageBody: body,
              adminUrl: `${SITE_URL}/admin/chat`,
            },
          },
        }),
      )
      .catch((err) => console.error("Notification email failed", err));
  };

  const startConversation = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const parsed = validateStart(form);
    if (!parsed) {
      setError(t.fill);
      return;
    }
    setLoading(true);
    try {
      const supabase = await loadSupabase();
      const token = genToken();
      const { error: convoErr } = await supabase
        .from("chat_conversations")
        .insert({ visitor_name: parsed.name, visitor_email: parsed.email, visitor_token: token });
      if (convoErr) throw new Error("conversation");

      localStorage.setItem(STORAGE_KEY, token);
      const { data: msg, error: msgErr } = await supabase.rpc("post_visitor_chat_message", { p_token: token, p_body: parsed.message });
      if (msgErr || !msg) {
        setError(t.notSent);
        return;
      }

      const { data } = await supabase.rpc("get_chat_by_token", { p_token: token });
      const chat = data as ChatData;
      if (!chat?.conversation) throw new Error("chat");

      setConversation(chat.conversation);
      setMessages(chat.messages ?? [msg as unknown as Message]);
      setForm({ name: "", email: "", message: "" });
      notifyOwner(chat.conversation, (msg as unknown as Message).id, parsed.message);
    } catch {
      setError(t.wrong);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!conversation || !draft.trim()) return;
    const token = localStorage.getItem(STORAGE_KEY);
    if (!token) return;
    const body = draft.trim().slice(0, 4000);
    setDraft("");
    const supabase = await loadSupabase();
    const { data, error: msgErr } = await supabase.rpc("post_visitor_chat_message", { p_token: token, p_body: body });
    if (msgErr || !data) {
      setError(t.notSent);
      return;
    }
    const msg = data as unknown as Message;
    setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    notifyOwner(conversation, msg.id, body);
  };

  if (!open) return null;

  return (
    <div
      className="fixed bottom-24 right-5 md:right-6 z-[60] w-[min(380px,calc(100vw-2.5rem))] h-[min(560px,calc(100vh-8rem))] rounded-2xl bg-card border border-border shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
      role="dialog"
      aria-label={t.dialog}
    >
      <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
        <div>
          <p className="font-serif font-semibold text-base leading-tight">{t.title}</p>
          <p className="text-xs opacity-80">{t.reply}</p>
        </div>
        <button onClick={() => setOpen(false)} aria-label={t.close} className="p-1 hover:bg-white/10 rounded">
          <X size={18} />
        </button>
      </div>

      {!conversation ? (
        <form onSubmit={startConversation} className="flex-1 overflow-y-auto p-4 space-y-3">
          <p className="text-sm text-muted-foreground">{t.intro}</p>
          <input
            type="text"
            required
            maxLength={100}
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={t.name}
            aria-label={t.name}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            maxLength={255}
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder={t.email}
            aria-label={t.email}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <textarea
            required
            maxLength={4000}
            rows={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder={t.message}
            aria-label={t.message}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-primary-foreground rounded-full py-2.5 text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
            {t.send}
          </button>
        </form>
      ) : (
        <>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-muted/30">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === "visitor" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words ${
                    m.sender === "visitor"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-card border border-border text-foreground rounded-bl-sm"
                  }`}
                >
                  {m.body}
                </div>
              </div>
            ))}
          </div>
          {error && <p className="px-3 pt-2 text-xs text-destructive">{error}</p>}
          <div className="border-t border-border p-2 flex gap-2 bg-card">
            <input
              type="text"
              maxLength={4000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={t.draft}
              aria-label={t.draft}
              className="flex-1 rounded-full border border-input bg-background px-3 py-2 text-sm"
            />
            <button
              onClick={sendMessage}
              disabled={!draft.trim()}
              aria-label={t.send}
              className="h-9 w-9 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatWidget;
