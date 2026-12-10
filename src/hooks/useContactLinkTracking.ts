import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { mapUrl } from "@/data/lodging";

/**
 * Global listener for contact-intent clicks (tel:, mailto:, sms:, our map) and
 * outgoing links to the StayBoost booking page (opened in a separate window).
 * Uses only low-cardinality props — never a destination that contains a user
 * identifier.
 */
export function useContactLinkTracking() {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      if (!href) return;

      if (href.startsWith("tel:")) {
        trackEvent("Contact Click", { product_category: "contact", source: "tel" });
        return;
      }
      if (href.startsWith("mailto:")) {
        trackEvent("Contact Click", { product_category: "contact", source: "mailto" });
        return;
      }
      if (href.startsWith("sms:")) {
        trackEvent("Contact Click", { product_category: "contact", source: "sms" });
        return;
      }
      if (href === mapUrl) {
        // A map open is intent to visit, not a booking or a completed sale.
        trackEvent("Contact Click", { product_category: "contact", source: "map" });
        return;
      }

      // Outgoing booking clicks — only track the click, never a completion.
      try {
        const url = new URL(href, window.location.origin);
        if (url.origin === window.location.origin) return;
        const host = url.hostname.toLowerCase();
        if (host === "stayboost.se" && url.pathname.startsWith("/boka/")) {
          trackEvent("Booking Started", {
            product_category: "booking",
            source: "outbound_stayboost",
          });
        }
      } catch {
        /* ignore malformed hrefs */
      }
    };

    document.addEventListener("click", handler, { capture: true, passive: true });
    return () => document.removeEventListener("click", handler, true);
  }, []);
}
