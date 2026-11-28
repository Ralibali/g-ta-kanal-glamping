import { useEffect } from "react";
import { CheckCircle2, MessageCircle, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { BUSINESS, GIFT_CARD } from "@/config/business";
import { trackEvent } from "@/lib/analytics";

const FOLLOW_UP = "Hej! Jag har precis köpt ett presentkort och undrar: ";
const TRACKED_KEY = "giftcard-purchase-tracked";

/** Tacksida efter betalning via Stripe Payment Link (noindex, se src/seo/routes.ts). */
const PresentkortTack = () => {
  useEffect(() => {
    // Räkna köpet en gång per flik, även om sidan laddas om.
    try {
      if (sessionStorage.getItem(TRACKED_KEY)) return;
      sessionStorage.setItem(TRACKED_KEY, "1");
    } catch {
      // sessionStorage kan vara blockerad – räkna ändå.
    }
    trackEvent("Add-on Purchased", { product_category: "giftcard", payment_method: "stripe", source: "giftcard_thanks", language: "sv" });
  }, []);

  const openChat = () => window.dispatchEvent(new CustomEvent("open-chat", { detail: { message: FOLLOW_UP } }));
  const mailto = `mailto:${BUSINESS.email}?subject=${encodeURIComponent("Mitt presentkort – Bergs Slussar Glamping")}&body=${encodeURIComponent(FOLLOW_UP)}`;

  return (
    <LanguageProvider value="sv">
      <Navbar />
      <main className="min-h-[80vh] bg-forest-dark pt-28 pb-20">
        <div className="container max-w-2xl">
          <div className="rounded-3xl bg-card p-8 md:p-12 text-center shadow-2xl">
            <CheckCircle2 className="mx-auto mb-5 text-primary" size={52} aria-hidden="true" />
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">Tack för ditt köp!</h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-3">
              Kvittot kommer till din e-post direkt. Själva presentkortet – med kod, mottagarens namn och din hälsning – skickar vi inom 24 timmar.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Fyllde du i mottagarens e-post går det direkt dit, annars till dig. Vill du ändra något eller har en fråga? Hör av dig, så fixar vi det.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={openChat}
                data-track="giftcard_thanks_chat"
                className="inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground px-7 py-3.5 rounded-full font-semibold shadow-lg"
              >
                <MessageCircle size={18} aria-hidden="true" /> Skriv till oss
              </button>
              <a href={mailto} className="inline-flex items-center justify-center gap-2 border-2 border-border text-foreground px-6 py-3.5 rounded-full font-semibold">
                <Mail size={18} aria-hidden="true" /> Mejla oss
              </a>
            </div>
            <p className="text-xs text-muted-foreground mt-8">
              Presentkortet gäller i {GIFT_CARD.validityMonths} månader för boende och tillval under säsongen ({BUSINESS.seasonMonths.sv}).
            </p>
          </div>
          <p className="text-center mt-8">
            <a href="/" className="text-primary-foreground/80 underline underline-offset-4 hover:text-primary-foreground">
              Till startsidan
            </a>
          </p>
        </div>
      </main>
      <ChatWidget />
      <Footer />
    </LanguageProvider>
  );
};

export default PresentkortTack;
