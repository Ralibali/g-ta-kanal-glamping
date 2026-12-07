import "./CanalHome.css";
import { ArrowRight } from "lucide-react";
import PageHead, { JsonLd } from "@/components/SiteMetaManager";
import { lodgingSchema, rate } from "@/data/lodging";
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
      <PageHead title={{ sv: "Bergs Slussar Glamping – glampingtält vid Göta kanal", en: "Bergs Slussar Glamping – tents by the Göta Canal", de: "Bergs Slussar Glamping – Zelte am Göta-Kanal" }[lang]}
        description={{ sv: `Bo vid Oscars sluss nära Linköping. Tre uppvärmda tält från ${rate()} kr per natt för en vuxen, med bäddade sängar. Se datum, tillval och boka direkt.`,
          en: "Stay in one of three heated tents at Oscars Lock by the Göta Canal, a short drive from Linköping. Check availability and prices for your dates and book directly.",
          de: "Übernachten Sie in einem von drei beheizten Zelten am Göta-Kanal bei Linköping. Termine und Preise direkt bei Bergs Slussar Glamping." }[lang]} />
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
            <h2>Maj eller september?</h2>
            <p>Långa kvällar på dragvägen i maj eller en septembermorgon vid slussarna. I våra guider hittar du utflykter och vad du behöver tänka på under respektive månad.</p>
            <div className="season-links">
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
