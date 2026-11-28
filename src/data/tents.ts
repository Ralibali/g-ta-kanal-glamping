import type { Lang } from "@/i18n/LanguageContext";

type Localized = Record<Lang, string>;

export interface Tent {
  id: 1 | 2 | 3;
  name: Localized;
  maxGuests: number;
  sofaBed: boolean;
  summary: Localized;
}

/** Tält 1 och 2: upp till fyra gäster (dubbelsäng + mindre bäddsoffa för två). Tält 3: högst två. */
export const TENTS: Tent[] = [
  {
    id: 1,
    name: { sv: "Sjöbrisretreatet", en: "Sjöbrisretreatet", de: "Sjöbrisretreatet" },
    maxGuests: 4,
    sofaBed: true,
    summary: {
      sv: "Rymlig dubbelsäng och en mindre bäddsoffa för två – bra för familjer och vänner.",
      en: "Spacious double bed plus a small sofa bed for two – great for families and friends.",
      de: "Großes Doppelbett und ein kleines Schlafsofa für zwei – ideal für Familien und Freunde.",
    },
  },
  {
    id: 2,
    name: { sv: "Naturkärnan", en: "Naturkärnan", de: "Naturkärnan" },
    maxGuests: 4,
    sofaBed: true,
    summary: {
      sv: "Dubbelsäng och bäddsoffa i ett ljust, ombonat tält nära naturen.",
      en: "Double bed and sofa bed in a bright, cosy tent close to nature.",
      de: "Doppelbett und Schlafsofa in einem hellen, gemütlichen Zelt mitten in der Natur.",
    },
  },
  {
    id: 3,
    name: { sv: "Lugnets yta", en: "The Calm Space", de: "Lugnets yta" },
    maxGuests: 2,
    sofaBed: false,
    summary: {
      sv: "Vårt tält för två – lugnt, ombonat och perfekt för en parhelg.",
      en: "Our tent for two – calm, cosy and perfect for a couple's weekend.",
      de: "Unser Zelt für zwei – ruhig, gemütlich und perfekt für ein Wochenende zu zweit.",
    },
  },
];

export const tentFeatures = (tent: Tent, lang: Lang): string[] => {
  const guests =
    lang === "en" ? `Up to ${tent.maxGuests} guests` : lang === "de" ? `Bis zu ${tent.maxGuests} Gäste` : `Upp till ${tent.maxGuests} gäster`;
  const base =
    lang === "en"
      ? ["Double bed", "Heating & electricity", "Mini fridge"]
      : lang === "de"
      ? ["Doppelbett", "Heizung & Strom", "Minikühlschrank"]
      : ["Dubbelsäng", "Värme & el", "Minikylskåp"];
  const sofa = tent.sofaBed ? [lang === "en" ? "Sofa bed" : lang === "de" ? "Schlafsofa" : "Bäddsoffa"] : [];
  return [guests, ...base.slice(0, 1), ...sofa, ...base.slice(1)];
};
