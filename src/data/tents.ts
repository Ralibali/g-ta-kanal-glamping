import sjobrisPhoto from "@/assets/glamping-interior-cozy.jpg";
import naturkarnanPhoto from "@/assets/glamping-interior-wide.jpg";
import lugnetsPhoto from "@/assets/glamping-interior-beds.jpg";

// The booking engine offers the pet add-on only for this tent.
export const dogFriendlyTent = { number: 3, name: "Lugnets yta", guests: 2 } as const;

export const tents = [
  {
    number: 1, name: "Sjöbrisretreatet", guests: 4, sofaBed: true, image: sjobrisPhoto,
    position: { sv: "Till höger", en: "On the right", de: "Rechts" },
    photoAlt: {
      sv: "Bord med en vas bredvid sängen i Sjöbrisretreatet",
      en: "A vase on a table beside the bed in Sjöbrisretreatet",
      de: "Tisch mit Vase neben dem Bett in Sjöbrisretreatet",
    },
  },
  {
    number: 2, name: "Naturkärnan", guests: 4, sofaBed: true, image: naturkarnanPhoto,
    position: { sv: "Till vänster", en: "On the left", de: "Links" },
    photoAlt: {
      sv: "Sängen och soffan i Naturkärnan sedda från tältöppningen",
      en: "The bed and sofa in Naturkärnan seen from the tent opening",
      de: "Blick vom Zelteingang auf Bett und Sofa in Naturkärnan",
    },
  },
  {
    ...dogFriendlyTent, sofaBed: false, image: lugnetsPhoto,
    position: { sv: "I mitten", en: "In the middle", de: "In der Mitte" },
    photoAlt: {
      sv: "Bäddad säng med gul pläd i Lugnets yta",
      en: "Made bed with a yellow throw in Lugnets yta",
      de: "Bezogenes Bett mit gelber Decke in Lugnets yta",
    },
  },
] as const;
