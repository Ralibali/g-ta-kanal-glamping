import { useRef, useState, type MouseEvent } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useLang, t } from "@/i18n/LanguageContext";
import img1 from "@/assets/glamping-interior-cozy.jpg";
import img2 from "@/assets/glamping-exterior-deck.jpg";
import img3 from "@/assets/glamping-night-lights.jpg";
import img4 from "@/assets/glamping-view-field.jpg";
import img5 from "@/assets/glamping-person-deck.jpg";
import img6 from "@/assets/glamping-reading.jpg";
import img7 from "@/assets/glamping-nature-kids.jpg";
import img8 from "@/assets/glamping-interior-beds.jpg";
import img1Small from "@/assets/glamping-interior-cozy-720.webp";
import img3Small from "@/assets/glamping-night-lights-720.webp";
import img4Small from "@/assets/glamping-view-field-720.webp";
import arch1 from "@/assets/img_9376.webp";
import arch2 from "@/assets/img_9374.webp";
import sunset1 from "@/assets/img_9375.webp";
import sunset2 from "@/assets/img_9377.webp";
import sunset3 from "@/assets/img_9373.webp";

const images = [
  { src: arch1, alt: {"sv": "Entrén till tälten i skymningen", "en": "Entrance to the tents at dusk", "de": "Eingang zu den Zelten in der Dämmerung"} },
  { src: img1, alt: {"sv": "Inne i ett av tälten", "en": "Interior of a furnished tent", "de": "Innenraum eines Zeltes"} },
  { src: sunset1, alt: {"sv": "Kvällsutsikt mot kanalen", "en": "Evening view towards the canal", "de": "Abendblick zum Kanal"} },
  { src: img2, alt: {"sv": "Glampingtält med trädäck", "en": "Tent with a wooden deck", "de": "Zelt mit Holzterrasse"} },
  { src: img3, alt: {"sv": "Ljusslingan ovanför sängen på kvällen", "en": "String lights above the bed at night", "de": "Lichterkette über dem Bett am Abend"} },
  { src: arch2, alt: {"sv": "Stigen genom ängen", "en": "Path through the meadow", "de": "Weg durch die Wiese"} },
  { src: img4, alt: {"sv": "Utsikt genom tältöppningen", "en": "View through the tent opening", "de": "Blick durch den Zelteingang"} },
  { src: sunset2, alt: {"sv": "Kvällshimlen över Berg", "en": "Evening sky over Berg", "de": "Abendhimmel über Berg"} },
  { src: img5, alt: {"sv": "En gäst på trädäcket", "en": "Guest on the deck", "de": "Gast auf der Terrasse"} },
  { src: img6, alt: {"sv": "Utsikt från den bäddade sängen", "en": "View from the made-up bed", "de": "Blick vom bezogenen Bett"} },
  { src: sunset3, alt: {"sv": "Träd längs gångvägen", "en": "Trees along the path", "de": "Bäume am Weg"} },
  { src: img7, alt: {"sv": "Barn på ängen", "en": "Children in the meadow", "de": "Kinder auf der Wiese"} },
  { src: img8, alt: {"sv": "Bäddade sängar i tältet", "en": "Made beds inside the tent", "de": "Bezogene Betten im Zelt"} },
];

const previews = [
  { index: 4, small: img3Small },
  { index: 1, small: img1Small },
  { index: 6, small: img4Small },
];

export default function GallerySection() {
  const lang = useLang();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const title = t(lang, "Bilder från Berg", "Photographs from Berg", "Bilder aus Berg");
  const next = (step: number) => setIndex(current => ((current ?? 0) + step + images.length) % images.length);

  const openPhoto = (event: MouseEvent<HTMLAnchorElement>, photo: number) => {
    if (!dialog.current?.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener.current = event.currentTarget;
    setIndex(photo);
    dialog.current.showModal();
  };

  return <section id="galleri" className="home-gallery">
    <div className="canal-wrap">
      <div className="gallery-heading">
        <h2>{title}</h2>
        <a className="canal-link" href="#galleribilder" onClick={event => openPhoto(event, 0)}>
          {t(lang, `Visa alla ${images.length} bilder`, `View all ${images.length} photos`, `Alle ${images.length} Bilder ansehen`)} <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
      <div className="gallery-strip">
        {previews.map(({ index: i, small }) => <a key={images[i].src} href={images[i].src} onClick={event => openPhoto(event, i)}>
          <figure><img src={small} alt={images[i].alt[lang]} loading="lazy" decoding="async" />
            <figcaption aria-hidden="true">{images[i].alt[lang]}</figcaption>
          </figure>
        </a>)}
      </div>
      <ul id="galleribilder" className="gallery-files">
        {images.map(photo => <li key={photo.src}><a className="canal-link" href={photo.src}>{photo.alt[lang]}</a></li>)}
      </ul>
    </div>
    <dialog className="photo-viewer" ref={dialog} aria-label={title}
      onKeyDown={event => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          next(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}
      onClose={() => { setIndex(null); opener.current?.focus({ preventScroll: true }); }}>
      <button className="viewer-close" type="button" aria-label={t(lang, "Stäng galleriet", "Close gallery", "Galerie schließen")} onClick={() => dialog.current?.close()}><X /></button>
      {index !== null && <img className="viewer-photo" src={images[index].src} alt={images[index].alt[lang]} />}
      <div className="viewer-controls">
        <button type="button" aria-label={t(lang, "Föregående bild", "Previous photo", "Vorheriges Bild")} onClick={() => next(-1)}><ArrowLeft /></button>
        <p aria-live="polite">{index !== null && `${index + 1} / ${images.length} · ${images[index].alt[lang]}`}</p>
        <button type="button" aria-label={t(lang, "Nästa bild", "Next photo", "Nächstes Bild")} onClick={() => next(1)}><ArrowRight /></button>
      </div>
    </dialog>
  </section>;
}
