import { mapUrl, mapQuery, contactAddress } from "@/data/lodging";
import ExternalEmbedGate from '@/components/ExternalEmbedGate';
import { motion } from "framer-motion";
import { MapPin, Car, Bus, ExternalLink } from "lucide-react";
import { useLang, t } from "@/i18n/LanguageContext";

const MapSection = () => {
  const lang = useLang();

  return (
    <section id="kontakt" className="py-20 md:py-28 bg-background">
      <div className="container">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            {t(lang, "Hitta hit", "How to find us", "Anfahrt")}
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="space-y-6 mb-8">
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MapPin className="text-primary" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t(lang, "Adress", "Address", "Adresse")}</p>
                  <p className="text-muted-foreground">{contactAddress}</p>
                  <p className="text-muted-foreground text-sm">
                    {t(lang, "(ca 15 min från Linköping)", "(approx. 15 min from Linköping)", "(etwa 15 Minuten von Linköping)")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Car className="text-primary" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t(lang, "Parkering", "Parking", "Parken")}</p>
                  <p className="text-muted-foreground">
                    {t(lang, "Finns på plats, kort promenad till tälten.", "Available on-site, short walk to the tents.", "Vom Besucherparkplatz sind es wenige Gehminuten bis zu den Zelten.")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Bus className="text-primary" size={20} />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{t(lang, "Kollektivtrafik", "Public transport", "Öffentliche Verkehrsmittel")}</p>
                  <p className="text-muted-foreground">
                    {t(lang, "Östgötatrafiken mot Berg/Ljungsbro", "Östgötatrafiken towards Berg/Ljungsbro", "Östgötatrafiken Richtung Berg/Ljungsbro")}
                  </p>
                </div>
              </div>
            </div>

            <motion.a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold shadow-lg"
            >
              {t(lang, "Öppna i Google Maps", "Open in Google Maps", "In Google Maps öffnen")}
              <ExternalLink size={16} />
            </motion.a>
          </motion.div>

          <motion.div
            initial={false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="rounded-2xl overflow-hidden shadow-xl"
          >
            <ExternalEmbedGate service="Google Maps" english={lang === "en"} german={lang === "de"}><iframe
              src={`https://maps.google.com/maps?q=${mapQuery}&z=14&output=embed`}
              width="100%"
              height="350"
              style={{ border: 0, borderRadius: "1rem" }}
              allowFullScreen
              loading="lazy"
              title={t(lang, "Karta till Bergs Slussar Glamping", "Map to Bergs Slussar Glamping", "Karte von Bergs Slussar Glamping")}
            /></ExternalEmbedGate>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default MapSection;
