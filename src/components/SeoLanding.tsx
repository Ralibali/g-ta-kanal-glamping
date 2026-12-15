import { nightlyPrices } from "@/data/season";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import PageHead, { JsonLd } from "./SiteMetaManager";
import Navbar from "@/components/Navbar";
import LandingPhotos from "./LandingPhotos";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { lodgingSchema } from "@/data/lodging";

export type SeoFaq = { q: string; a: string };

export interface SeoLandingProps {
  title: string;
  description: string;
  canonical: string;
  breadcrumbLabel: string;
  h1: string;
  intro: ReactNode;
  sections: { h2: string; body: ReactNode }[];
  faqs: SeoFaq[];
  cta: { heading: string; text: string; button: string; href?: string };
}

const SeoLanding = ({
  title,
  description,
  canonical,
  breadcrumbLabel,
  h1,
  intro,
  sections,
  faqs,
  cta,
}: SeoLandingProps) => {

  const ctaHref = cta.href ?? "/boka";
  const isContactPage = canonical.endsWith("/kontakt");

  return (
    <LanguageProvider value="sv">
      <PageHead title={title} description={description} />
      {isContactPage && <JsonLd data={lodgingSchema} />}
      <Navbar solid />
      <main id="main-content" tabIndex={-1} className="canal-reading pt-24">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": isContactPage ? "ContactPage" : "WebPage",
              "@id": canonical + "#webpage",
              name: title,
              description,
              url: canonical,
              about: { "@id": lodgingSchema["@id"] },
              ...(isContactPage ? { mainEntity: { "@id": lodgingSchema["@id"] } } : {}),
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Hem",
                  item: "https://goglampingsweden.se/",
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: breadcrumbLabel,
                  item: canonical,
                },
              ],
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.a,
                },
              })),
            }),
          }}
        />

        <article className="container max-w-3xl py-12 md:py-20">
          <nav aria-label="Brödsmulor" className="text-sm text-muted-foreground mb-8 flex items-center flex-wrap gap-1">
            <Link to="/" className="hover:text-primary transition-colors">
              Hem
            </Link>
            <ChevronRight aria-hidden="true" size={14} className="text-muted-foreground" />
            <span aria-current="page" className="text-foreground">{breadcrumbLabel}</span>
          </nav>

          <div>
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              {h1}
            </h1>

            <div className="text-lg text-muted-foreground leading-relaxed mb-10 space-y-4">
              {intro}
            </div>

            {!canonical.endsWith("/kontakt") && <LandingPhotos />}
            {sections.map((s) => (
              <section key={s.h2} className="mb-10">
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">
                  {s.h2}
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4 [&_a]:underline [&_a]:underline-offset-4 [&_a]:text-primary">
                  {s.body}
                </div>
              </section>
            ))}

            <section className="mb-10">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-4">
                Vanliga frågor
              </h2>
              {faqs.map(f => <details key={f.q} className="border-b py-4">
                <summary className="cursor-pointer font-serif text-lg font-semibold">{f.q}</summary>
                <p className="pt-3 text-muted-foreground leading-relaxed">{f.a}</p>
              </details>)}
            </section>

            <section className="bg-sand rounded-2xl p-8 md:p-10 text-center">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-3">
                {cta.heading}
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl mx-auto">
                {cta.text}
                {ctaHref === "/boka" && <span className="mt-2 block">Säsongen 2027 · {nightlyPrices()}</span>}
              </p>
              <a href={ctaHref} className="inline-flex min-h-11 items-center gap-3 bg-primary px-6 py-3 font-semibold text-primary-foreground hover:underline">
                {cta.button}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </section>
          </div>
        </article>
      </main>
      <Footer />
    </LanguageProvider>
  );
};

export default SeoLanding;
