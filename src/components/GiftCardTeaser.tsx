import { Gift } from "lucide-react";
import teaserImg from "@/assets/glamping-night-lights.webp";
import ScrollReveal from "./ScrollReveal";

/** Puff för presentkort på svenska startsidan. */
const GiftCardTeaser = () => (
  <section className="py-16 md:py-20 bg-background">
    <div className="container max-w-5xl">
      <ScrollReveal>
        <div className="grid md:grid-cols-5 overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm">
          <img
            src={teaserImg}
            alt="Ombonat glampingtält med ljusslingor på kvällen"
            width={1080}
            height={1080}
            loading="lazy"
            decoding="async"
            className="md:col-span-2 h-56 md:h-full w-full object-cover"
          />
          <div className="md:col-span-3 p-7 md:p-10 flex flex-col justify-center">
            <p className="inline-flex items-center gap-2 text-accent text-sm font-semibold uppercase tracking-[0.18em] mb-3">
              <Gift size={16} aria-hidden="true" /> Presentkort
            </p>
            <h2 className="font-serif text-2xl md:text-4xl font-bold text-foreground mb-3 leading-tight">Ge bort en natt vid Göta kanal</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              En upplevelse i stället för en sak – till jul, födelsedag eller bara för att. Mottagaren väljer själv datum under säsongen.
            </p>
            <div>
              <a
                href="/presentkort"
                data-track="giftcard_teaser"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3.5 rounded-full font-semibold shadow-lg shadow-primary/20 transition-transform hover:scale-[1.02]"
              >
                Köp presentkort
              </a>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>
);

export default GiftCardTeaser;
