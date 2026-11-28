import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import RelatedLinks from "@/components/RelatedLinks";
import StarRow from "@/components/StarRow";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { BUSINESS, ratingLabel } from "@/config/business";
import defaultImage from "@/assets/glamping-exterior-deck.webp";

export type SeoFaq = { q: string; a: string };

export interface SeoLandingProps {
  /** Titel och beskrivning för <head> sätts i src/seo/routes.ts – fälten finns kvar för läsbarhet. */
  title: string;
  description: string;
  canonical: string;
  breadcrumbLabel: string;
  h1: string;
  intro: ReactNode;
  sections: { h2: string; body: ReactNode }[];
  faqs: SeoFaq[];
  cta: { heading: string; text: string; button: string; href?: string };
  image?: { src: string; alt: string };
}

const SeoLanding = ({ title, description, canonical, breadcrumbLabel, h1, intro, sections, faqs, cta, image }: SeoLandingProps) => {
  const ctaHref = cta.href ?? "/boka";
  const hero = image ?? { src: defaultImage, alt: "Glampingtält med trädäck vid Bergs slussar och Göta kanal" };

  return (
    <LanguageProvider value="sv">
      <Navbar />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                { "@type": "WebPage", name: title, description, url: canonical, inLanguage: "sv-SE", about: { "@id": "https://goglampingsweden.se/#lodging" } },
                {
                  "@type": "BreadcrumbList",
                  itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Hem", item: "https://goglampingsweden.se/" },
                    { "@type": "ListItem", position: 2, name: breadcrumbLabel, item: canonical },
                  ],
                },
                {
                  "@type": "FAQPage",
                  mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })),
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />

        <div className="relative h-[42vh] min-h-[300px] max-h-[460px] overflow-hidden bg-forest-dark">
          <img src={hero.src} alt={hero.alt} width={1080} height={1080} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/30" />
        </div>

        <article className="container max-w-3xl py-10 md:py-16">
          <nav aria-label="Brödsmulor" className="text-sm text-muted-foreground mb-6 flex items-center flex-wrap gap-1">
            <Link to="/" className="hover:text-primary transition-colors">
              Hem
            </Link>
            <ChevronRight size={14} className="text-muted-foreground" aria-hidden="true" />
            <span className="text-foreground">{breadcrumbLabel}</span>
          </nav>

          <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-5 leading-tight">{h1}</h1>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-8 text-sm">
            <a href={BUSINESS.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-foreground hover:underline">
              <StarRow className="w-4 h-4 text-accent" /> {ratingLabel("sv")}
            </a>
            <Link to={ctaHref} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline" data-track="landing_top_book">
              Se lediga datum <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="text-lg text-muted-foreground leading-relaxed mb-10 space-y-4">{intro}</div>

          {sections.map((section) => (
            <section key={section.h2} className="mb-10">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">{section.h2}</h2>
              <div className="text-muted-foreground leading-relaxed space-y-4">{section.body}</div>
            </section>
          ))}

          <section className="mb-10">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">Vanliga frågor</h2>
            <div className="divide-y divide-border border-y border-border">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-serif text-lg text-foreground [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" size={18} aria-hidden="true" />
                  </summary>
                  <p className="pb-4 text-muted-foreground leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="bg-sand rounded-2xl p-8 md:p-10 text-center">
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-3">{cta.heading}</h2>
            <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl mx-auto">{cta.text}</p>
            <Link
              to={ctaHref}
              data-track="landing_bottom_book"
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-8 py-4 rounded-full text-lg font-semibold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {cta.button}
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </section>

          <RelatedLinks />
        </article>
      </main>
      <ChatWidget />
      <Footer />
    </LanguageProvider>
  );
};

export default SeoLanding;
