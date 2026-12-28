import { nightlyPrices, season, stayDate } from "@/data/season";
import "./CanalHome.css";
import { ArrowRight } from "lucide-react";
import PageHead, { JsonLd } from "@/components/SiteMetaManager";
import { lodgingSchema } from "@/data/lodging";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import TentsSection from "@/components/TentsSection";
import IncludedSection from "@/components/IncludedSection";
import GallerySection from "@/components/GallerySection";
import ActivitiesSection from "@/components/ActivitiesSection";
import TestimonialSection from "@/components/TestimonialSection";
import BookingSection from "@/components/BookingSection";
import FAQSection from "@/components/FAQSection";
import ManageBookingSection from "@/components/ManageBookingSection";
import MapSection from "@/components/MapSection";
import Footer from "@/components/Footer";
import MobileBookingBar from "@/components/MobileBookingBar";
import ChatWidget from "@/components/ChatWidget";
import { LanguageProvider, type Lang } from "@/i18n/LanguageContext";

interface IndexProps {
  lang?: Lang;
}

const Index = ({ lang = "sv" }: IndexProps) => {
  return (
    <LanguageProvider value={lang}>
      <PageHead title={{ sv: "Glamping i Östergötland | Bergs Slussar Glamping", en: "Bergs Slussar Glamping – tents by the Göta Canal", de: "Bergs Slussar Glamping – Zelte am Göta-Kanal" }[lang]}
        description={{ sv: `Glamping vid Göta kanal, 15 minuter från Linköping. ${nightlyPrices()} Bäddade sängar och städning ingår.`,
          en: `Glamping by the Göta Canal near Linköping in 2027. ${nightlyPrices("en")} Linen and cleaning included.`,
          de: `Glamping am Göta-Kanal bei Linköping 2027. ${nightlyPrices("de")} Inklusive Bettwäsche und Reinigung.` }[lang]} />
      <JsonLd data={lodgingSchema} />
      <div className="canal-home">
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          <TentsSection />
          <BookingSection />
          <AboutSection />
          <IncludedSection />
          <GallerySection />
          <ActivitiesSection />
          {lang === "sv" && <section className="canal-seasons canal-wrap">
            <h2>När kan du bo i tält vid Bergs slussar?</h2>
            <p>Säsongens första natt är den {stayDate(season.firstNight)} och den sista är den {stayDate(season.lastNight)}. Stannar du en natt? Följ slusstrappan ner till Roxen. Har du en hel dag kan du cykla längs kanalen mot Borensberg.</p>
            <div className="season-links">
              <a className="canal-link" href="/boka">Se lediga datum och totalpris <ArrowRight size={16} aria-hidden="true" /></a>
              <a className="canal-link" href="/presentkort">Ge bort en natt med presentkort <ArrowRight size={16} aria-hidden="true" /></a>
              <a className="canal-link" href="/boende-gota-kanal">Boende vid Göta kanal för familjen <ArrowRight size={16} aria-hidden="true" /></a>
              <a className="canal-link" href="/blogg/glamping-med-hund-fragor-fore-bokning">Glamping med hund <ArrowRight size={16} aria-hidden="true" /></a>
              <a className="canal-link" href="/glamping-ostergotland">Utflykter i Östergötland <ArrowRight size={16} aria-hidden="true" /></a>
              <a className="canal-link" href="/glamping-i-maj">Glamping i maj <ArrowRight size={16} aria-hidden="true" /></a>
              <a className="canal-link" href="/hostglamping">Höstglamping i september <ArrowRight size={16} aria-hidden="true" /></a>
            </div>
          </section>}
          <TestimonialSection />
          <FAQSection />
          <ManageBookingSection />
          <MapSection />
        </main>
        <MobileBookingBar />
        <ChatWidget />
        <Footer />
      </div>
    </LanguageProvider>
  );
};

export default Index;
