import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { giftCard } from "@/data/giftCard";
import { brand, contactDetails } from "@/data/lodging";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { trackEvent } from "@/lib/analytics";

const COUNTED = "giftcard-purchase-counted";

/** Hit skickar Stripe köparen efter betalningen. Sidan ligger bakom noindex. */
export default function PresentkortTack() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(COUNTED)) return;
      sessionStorage.setItem(COUNTED, "1");
    } catch {
      // Utan sessionStorage räknas köpet ändå, men en omladdning kan räknas två gånger.
    }
    trackEvent("Add-on Purchased", {
      product_category: "giftcard",
      payment_method: "stripe",
      source: "giftcard_thanks",
      language: "sv",
    });
  }, []);

  return (
    <LanguageProvider value="sv">
      <Helmet>
        <title>Tack för ditt köp | {brand}</title>
      </Helmet>
      <Navbar solid />
      <main id="main-content" tabIndex={-1} className="canal-reading pt-24">
        <article className="container max-w-3xl space-y-5 py-12 text-lg leading-relaxed text-muted-foreground md:py-20">
          <h1 className="font-serif text-3xl font-bold leading-tight text-foreground md:text-5xl">Tack för ditt köp</h1>
          <p>
            Vi mejlar presentkortet inom {giftCard.deliveryHours} timmar. Skrev du mottagarens e-post i kassan skickar
            vi det dit. Annars kommer det till dig.
          </p>
          <p>Du har 14 dagars ångerrätt. <a className="underline" href="/presentkort#angra-avtal">Ångra köp av presentkort</a></p>
          <p>
            Har kortet inte kommit i tid, eller vill du ändra hälsningen? Mejla{" "}
            <a className="text-primary underline underline-offset-4" href={`mailto:${contactDetails.email}`}>
              {contactDetails.email}
            </a>{" "}
            eller ring{" "}
            <a className="text-primary underline underline-offset-4" href={`tel:${contactDetails.telephone}`}>
              {contactDetails.displayPhone}
            </a>
            .
          </p>
          <p>
            <a className="text-primary underline underline-offset-4" href="/boende-bergs-slussar">
              Se tälten som mottagaren kan välja mellan
            </a>
          </p>
        </article>
      </main>
      <Footer />
    </LanguageProvider>
  );
}
