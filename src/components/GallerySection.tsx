import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import { useLang } from "@/i18n/LanguageContext";
import img1 from "@/assets/glamping-interior-cozy.webp";
import img2 from "@/assets/glamping-exterior-deck.webp";
import img3 from "@/assets/glamping-night-lights.webp";
import img4 from "@/assets/glamping-view-field.webp";
import img5 from "@/assets/glamping-person-deck.webp";
import img6 from "@/assets/glamping-reading.webp";
import img7 from "@/assets/glamping-nature-kids.webp";
import img8 from "@/assets/glamping-interior-beds.webp";
import arch1 from "@/assets/img_9376.jpg.asset.json";
import arch2 from "@/assets/img_9374.jpg.asset.json";
import sunset1 from "@/assets/img_9375.jpg.asset.json";
import sunset2 from "@/assets/img_9377.jpg.asset.json";
import sunset3 from "@/assets/img_9373.jpg.asset.json";

const images = [
  { src: arch1.url, alt: "Entrén till Bergs Slussar Glamping med tält och lyktor i skymningen" },
  { src: img1, alt: "Ombonad dubbelsäng i glampingtält vid Bergs slussar" },
  { src: sunset1.url, alt: "Solnedgång över Göta kanal vid Bergs slussar" },
  { src: img2, alt: "Glampingtält med trädäck och utemöbler vid Göta kanal" },
  { src: img3, alt: "Glampingtält med ljusslingor på kvällen" },
  { src: arch2.url, alt: "Kvällsstämning vid glampingtälten i Berg" },
  { src: img4, alt: "Utsikt över fälten från glampingen nära Linköping" },
  { src: sunset2.url, alt: "Skymning över hamnen vid Bergs slussar" },
  { src: img5, alt: "Gäst som njuter av morgonen på tältets trädäck" },
  { src: img6, alt: "Läsning och avkoppling i glampingtältet" },
  { src: sunset3.url, alt: "Segelbåtar i solnedgång vid Bergs slussars hamn" },
  { src: img7, alt: "Barn som leker i naturen vid Göta kanal" },
  { src: img8, alt: "Bäddade sängar i glampingtält vid Bergs slussar" },
];

const COPY = {
  sv: { eyebrow: "Galleri", title: "Bilder säger mer än ord", open: "Visa större bild", close: "Stäng", prev: "Föregående bild", next: "Nästa bild" },
  en: { eyebrow: "Gallery", title: "Pictures say more than words", open: "View larger image", close: "Close", prev: "Previous image", next: "Next image" },
  de: { eyebrow: "Galerie", title: "Bilder sagen mehr als Worte", open: "Größeres Bild anzeigen", close: "Schließen", prev: "Vorheriges Bild", next: "Nächstes Bild" },
};

const GallerySection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIdx(null);
      if (event.key === "ArrowRight") setLightboxIdx((index) => (index === null ? index : Math.min(index + 1, images.length - 1)));
      if (event.key === "ArrowLeft") setLightboxIdx((index) => (index === null ? index : Math.max(index - 1, 0)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  return (
    <section id="galleri" className="py-24 md:py-32" style={{ background: "var(--section-gradient)" }}>
      <div className="container">
        <ScrollReveal className="text-center mb-16">
          <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-3 font-semibold">{c.eyebrow}</p>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">{c.title}</h2>
        </ScrollReveal>

        <div className="columns-2 md:columns-3 gap-4 space-y-4">
          {images.map((img, index) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setLightboxIdx(index)}
              aria-label={`${c.open}: ${img.alt}`}
              className="block w-full overflow-hidden rounded-2xl break-inside-avoid group cursor-zoom-in relative"
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
                decoding="async"
              />
            </button>
          ))}
        </div>
      </div>

      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={images[lightboxIdx].alt}
          className="fixed inset-0 z-[100] bg-foreground/95 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxIdx(null)}
        >
          <button type="button" aria-label={c.close} className="absolute top-6 right-6 text-primary-foreground/80 hover:text-primary-foreground" onClick={() => setLightboxIdx(null)}>
            <X size={32} />
          </button>
          <img
            src={images[lightboxIdx].src}
            alt={images[lightboxIdx].alt}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          />
          {lightboxIdx > 0 && (
            <button
              type="button"
              aria-label={c.prev}
              className="absolute left-3 md:left-8 text-primary-foreground/70 hover:text-primary-foreground"
              onClick={(event) => {
                event.stopPropagation();
                setLightboxIdx(lightboxIdx - 1);
              }}
            >
              <ChevronLeft size={44} />
            </button>
          )}
          {lightboxIdx < images.length - 1 && (
            <button
              type="button"
              aria-label={c.next}
              className="absolute right-3 md:right-8 text-primary-foreground/70 hover:text-primary-foreground"
              onClick={(event) => {
                event.stopPropagation();
                setLightboxIdx(lightboxIdx + 1);
              }}
            >
              <ChevronRight size={44} />
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default GallerySection;
