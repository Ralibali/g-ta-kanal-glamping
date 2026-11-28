import ExternalEmbedGate from "@/components/ExternalEmbedGate";
import { MapPin, Car, Bus, ExternalLink, Clock } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { BUSINESS, fullAddress } from "@/config/business";
import ScrollReveal from "./ScrollReveal";

const COPY = {
  sv: {
    title: "Hitta hit",
    lead: "Glampingen ligger högt vid Oskars sluss i Berg, alldeles intill slusstrappan längs Göta kanal.",
    address: "Adress",
    fromLkpg: "Cirka 15 minuter med bil från Linköping",
    parking: "Parkering",
    parkingText: "Allmän parkering vid Berg (liten avgift), en kort promenad från tälten. Gratis pendlarparkering finns vid infarten till Berg.",
    transit: "Kollektivtrafik",
    transitText: "Östgötatrafikens bussar mot Berg och Ljungsbro.",
    times: "Tider",
    timesText: `Incheckning från ${BUSINESS.checkIn} · utcheckning senast ${BUSINESS.checkOut}`,
    maps: "Öppna i Google Maps",
    mapTitle: "Karta till Bergs Slussar Glamping",
  },
  en: {
    title: "How to find us",
    lead: "The glamping site sits high above Oskar's Lock in Berg, right next to the lock staircase on the Göta Canal.",
    address: "Address",
    fromLkpg: "About 15 minutes by car from Linköping",
    parking: "Parking",
    parkingText: "Public car park at Berg (small fee), a short walk from the tents. Free commuter parking at the entrance to Berg.",
    transit: "Public transport",
    transitText: "Östgötatrafiken buses towards Berg and Ljungsbro.",
    times: "Times",
    timesText: `Check-in from ${BUSINESS.checkIn} · check-out by ${BUSINESS.checkOut}`,
    maps: "Open in Google Maps",
    mapTitle: "Map to Bergs Slussar Glamping",
  },
  de: {
    title: "Anfahrt",
    lead: "Der Glampingplatz liegt oberhalb der Oskar-Schleuse in Berg, direkt neben der Schleusentreppe am Göta-Kanal.",
    address: "Adresse",
    fromLkpg: "Etwa 15 Minuten mit dem Auto von Linköping",
    parking: "Parken",
    parkingText: "Öffentlicher Parkplatz in Berg (kleine Gebühr), wenige Gehminuten von den Zelten. Kostenloser Pendlerparkplatz an der Einfahrt nach Berg.",
    transit: "Öffentliche Verkehrsmittel",
    transitText: "Busse von Östgötatrafiken Richtung Berg und Ljungsbro.",
    times: "Zeiten",
    timesText: `Check-in ab ${BUSINESS.checkIn} Uhr · Check-out bis ${BUSINESS.checkOut} Uhr`,
    maps: "In Google Maps öffnen",
    mapTitle: "Karte zu Bergs Slussar Glamping",
  },
};

const MapSection = () => {
  const lang = useLang();
  const c = COPY[lang];
  const rows = [
    { icon: MapPin, title: c.address, text: fullAddress(), sub: c.fromLkpg },
    { icon: Car, title: c.parking, text: c.parkingText },
    { icon: Bus, title: c.transit, text: c.transitText },
    { icon: Clock, title: c.times, text: c.timesText },
  ];

  return (
    <section id="kontakt" className="py-20 md:py-28 bg-background scroll-mt-16">
      <div className="container">
        <ScrollReveal className="text-center mb-14 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">{c.title}</h2>
          <p className="text-muted-foreground text-lg">{c.lead}</p>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <address className="not-italic space-y-6 mb-8">
              {rows.map((row) => (
                <div key={row.title} className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <row.icon className="text-primary" size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{row.title}</p>
                    <p className="text-muted-foreground">{row.text}</p>
                    {row.sub && <p className="text-muted-foreground text-sm">{row.sub}</p>}
                  </div>
                </div>
              ))}
            </address>

            <a
              href={BUSINESS.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold shadow-lg transition-transform hover:scale-[1.02]"
            >
              {c.maps}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-xl">
            <ExternalEmbedGate service="Google Maps" lang={lang}>
              <iframe
                src={`https://maps.google.com/maps?q=${BUSINESS.geo.latitude},${BUSINESS.geo.longitude}&z=14&output=embed`}
                width="100%"
                height="350"
                style={{ border: 0, borderRadius: "1rem" }}
                allowFullScreen
                loading="lazy"
                title={c.mapTitle}
              />
            </ExternalEmbedGate>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MapSection;
