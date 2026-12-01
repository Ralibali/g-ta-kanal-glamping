import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import { useLang, t } from "@/i18n/LanguageContext";
import img1 from "@/assets/glamping-interior-cozy.jpg";
import img2 from "@/assets/glamping-exterior-deck.jpg";
import img3 from "@/assets/glamping-night-lights.jpg";
import img4 from "@/assets/glamping-view-field.jpg";
import img5 from "@/assets/glamping-person-deck.jpg";
import img6 from "@/assets/glamping-reading.jpg";
import img7 from "@/assets/glamping-nature-kids.jpg";
import img8 from "@/assets/glamping-interior-beds.jpg";
import arch1 from "@/assets/img_9376.webp";
import arch2 from "@/assets/img_9374.webp";
import sunset1 from "@/assets/img_9375.webp";
import sunset2 from "@/assets/img_9377.webp";
import sunset3 from "@/assets/img_9373.webp";

const images = [
  { src: arch1, alt: {"sv": "Entrén till tälten i skymningen", "en": "Entrance to the tents at dusk", "de": "Eingang zu den Zelten in der Dämmerung"}, span: "col-span-2 row-span-2" },
  { src: img1, alt: {"sv": "Inne i ett av tälten", "en": "Interior of a furnished tent", "de": "Innenraum eines Zeltes"}, span: "col-span-1 row-span-2" },
  { src: sunset1, alt: {"sv": "Kvällsutsikt mot kanalen", "en": "Evening view towards the canal", "de": "Abendblick zum Kanal"}, span: "col-span-2 row-span-1" },
  { src: img2, alt: {"sv": "Glampingtält med trädäck", "en": "Tent with a wooden deck", "de": "Zelt mit Holzterrasse"}, span: "col-span-1 row-span-1" },
  { src: img3, alt: {"sv": "Upplysta tält vid Bergs slussar", "en": "Tents lit up in the evening", "de": "Beleuchtete Zelte am Abend"}, span: "col-span-1 row-span-1" },
  { src: arch2, alt: {"sv": "Stigen genom ängen", "en": "Path through the meadow", "de": "Weg durch die Wiese"}, span: "col-span-2 row-span-1" },
  { src: img4, alt: {"sv": "Utsikt över fälten", "en": "View across the fields", "de": "Blick über die Felder"}, span: "col-span-2 row-span-1" },
  { src: sunset2, alt: {"sv": "Hamnen i skymningen", "en": "Harbour at dusk", "de": "Hafen in der Dämmerung"}, span: "col-span-1 row-span-1" },
  { src: img5, alt: {"sv": "En gäst på trädäcket", "en": "Guest on the deck", "de": "Gast auf der Terrasse"}, span: "col-span-1 row-span-1" },
  { src: img6, alt: {"sv": "En lässtund i tältet", "en": "Reading in the tent", "de": "Lesen im Zelt"}, span: "col-span-1 row-span-1" },
  { src: sunset3, alt: {"sv": "Träd längs gångvägen", "en": "Trees along the path", "de": "Bäume am Weg"}, span: "col-span-1 row-span-1" },
  { src: img7, alt: {"sv": "Barn på ängen", "en": "Children in the meadow", "de": "Kinder auf der Wiese"}, span: "col-span-1 row-span-1" },
  { src: img8, alt: {"sv": "Bäddade sängar i tältet", "en": "Made beds inside the tent", "de": "Bezogene Betten im Zelt"}, span: "col-span-1 row-span-2" },
];

const GallerySection = () => {
  const lang = useLang();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  return (
    <section id="galleri" className="py-24 md:py-32" style={{ background: "var(--section-gradient)" }}>
      <div className="container">
        <ScrollReveal>
          <div className="text-center mb-16">
            <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">
              {t(lang, "Galleri", "Gallery", "Galerie")}
            </p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              {t(lang, "Bilder säger mer än ord", "Pictures say more than words", "Bilder aus Berg")}
            </h2>
          </div>
        </ScrollReveal>

        <div className="columns-2 md:columns-3 gap-4 space-y-4">
          {images.map((img, i) => (
            <ScrollReveal key={i} delay={i * 80}>
              <button onClick={() => setLightboxIdx(i)} className="block w-full overflow-hidden rounded-2xl break-inside-avoid group cursor-pointer relative">
                <img src={img.src} alt={img.alt[lang]} className="w-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors duration-300 rounded-2xl" />
              </button>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-[100] bg-foreground/95 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in" onClick={() => setLightboxIdx(null)}>
          <span aria-live="polite" className="absolute top-8 left-6 text-white">{lightboxIdx + 1} / {images.length}</span>
          <button aria-label={t(lang, "Stäng", "Close", "Schließen")} className="min-h-11 min-w-11 absolute top-6 right-6 text-primary-foreground/80 hover:text-primary-foreground text-3xl font-light transition-colors" onClick={() => setLightboxIdx(null)}>✕</button>
          <img src={images[lightboxIdx].src} alt={images[lightboxIdx].alt[lang]} className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
          {lightboxIdx > 0 && (
            <button className="absolute left-4 md:left-8 text-primary-foreground/60 hover:text-primary-foreground text-5xl transition-colors" onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx - 1); }}>‹</button>
          )}
          {lightboxIdx < images.length - 1 && (
            <button className="absolute right-4 md:right-8 text-primary-foreground/60 hover:text-primary-foreground text-5xl transition-colors" onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx + 1); }}>›</button>
          )}
        </div>
      )}
    </section>
  );
};

export default GallerySection;
