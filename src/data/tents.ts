import sjobrisPhoto from "@/assets/glamping-interior-cozy-640.webp";
import naturkarnanPhoto from "@/assets/glamping-interior-wide-640.webp";
import lugnetsPhoto from "@/assets/glamping-interior-beds-640.webp";

export const tents = [
  {
    number: 1, unitId: "6451e6b0-2048-4176-9786-2df9d2d97c66", name: "Sjöbrisretreatet", guests: 4, sofaBed: true, image: sjobrisPhoto,
    position: { sv: "Till höger", en: "On the right", de: "Rechts" },
    photoAlt: {
      sv: "Bord med en vas bredvid sängen i Sjöbrisretreatet",
      en: "A vase on a table beside the bed in Sjöbrisretreatet",
      de: "Tisch mit Vase neben dem Bett in Sjöbrisretreatet",
    },
  },
  {
    number: 2, unitId: "e21c21e8-6ee0-45de-b3da-7bff0bf20aa6", name: "Naturkärnan", guests: 4, sofaBed: true, image: naturkarnanPhoto,
    position: { sv: "Till vänster", en: "On the left", de: "Links" },
    photoAlt: {
      sv: "Sängen och soffan i Naturkärnan sedda från tältöppningen",
      en: "The bed and sofa in Naturkärnan seen from the tent opening",
      de: "Blick vom Zelteingang auf Bett und Sofa in Naturkärnan",
    },
  },
  {
    number: 3, unitId: "1d873a3c-09a7-4680-87ec-bddd97be2534", name: "Lugnets yta", guests: 2, sofaBed: false, image: lugnetsPhoto,
    position: { sv: "I mitten", en: "In the middle", de: "In der Mitte" },
    photoAlt: {
      sv: "Bäddad säng med gul pläd i Lugnets yta",
      en: "Made bed with a yellow throw in Lugnets yta",
      de: "Bezogenes Bett mit gelber Decke in Lugnets yta",
    },
  },
] as const;
