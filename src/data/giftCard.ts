import { season } from "./season";

/**
 * Stripe Payment Links för produkten "Presentkort – Bergs Slussar Glamping".
 * Kassan tar mottagarens namn, hälsning och e-post och skickar köparen till
 * /presentkort/tack. Ändra beloppet i Stripe innan det ändras här.
 */
export const giftCard = {
  validMonths: 12,
  deliveryHours: 24,
  amounts: [
    { amount: 1000, adults: 1, url: "https://buy.stripe.com/4gMfZh3186Lc6eE3bY0Fi0g" },
    { amount: 2000, adults: 2, url: "https://buy.stripe.com/eVq7sLgRY2uWauU6oa0Fi0h" },
    { amount: 3000, adults: 3, url: "https://buy.stripe.com/9B69AT9pwfhIgTieUG0Fi0i" },
  ],
  custom: { min: 500, max: 20000, url: "https://buy.stripe.com/14A9AT3187Pg6eE7se0Fi0j" },
} as const;

/** Priset för en natt som beloppet ska räcka till. */
export const nightFor = (adults: 1 | 2 | 3) => season.adultRates[adults - 1];
