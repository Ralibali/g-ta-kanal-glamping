import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";

const IncludedSection = () => {
  const lang = useLang();

  const items = lang === "en"
    ? [
        "Made beds, bed linen & towels",
        "Electricity for charging and equipment",
        "Fan",
        "Coffee, tea & a bottle of water",
        "Cleaning at check-out",
        "Access to service house (toilet, shower, baby changing) ~150 m from the tents",
      ]
    : [
        "Bäddade sängar, sänglinne & handdukar",
        "El för mobilladdning och utrustning",
        "Fläkt",
        "Kaffe, te & en flaska vatten",
        "Städning vid utcheckning",
        "Tillgång till servicehus (toalett, dusch, skötrum) ~150 m från tälten",
      ];

  return (
    <section className="py-20 md:py-28 bg-sand">
      <div className="container max-w-4xl">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            {lang === "en" ? "Always included in the price" : "Vad som ingår"}
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-x-10 gap-y-4 mb-10">
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="flex items-start gap-3"
            >
              <Check className="text-primary shrink-0 mt-0.5" size={20} />
              <span className="text-foreground font-medium">{item}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-accent/15 border border-accent/30 rounded-2xl p-5"
        >
          <h3 className="font-semibold text-foreground">
            {lang === "en" ? "Mini fridge in your tent" : "Minikyl i tältet"}
          </h3>
          <p className="mt-1 text-foreground text-sm">
            {lang === "en"
              ? "Bring your own breakfast and keep it in the mini fridge. We do not serve breakfast during the 2027 season."
              : "Ta gärna med egen frukost och förvara den i minikylen. Vi erbjuder ingen frukost under säsongen 2027."}
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default IncludedSection;
