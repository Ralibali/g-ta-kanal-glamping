import PageHead, { JsonLd } from "@/components/SiteMetaManager";
import { lodgingSchema, rate } from "@/data/lodging";
import GermanVisit from "@/components/GermanVisit";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ConstructionNotice from "@/components/ConstructionNotice";
import USPSection from "@/components/USPSection";
import AboutSection from "@/components/AboutSection";
import TentsSection from "@/components/TentsSection";
import IncludedSection from "@/components/IncludedSection";
import GallerySection from "@/components/GallerySection";
import ActivitiesSection from "@/components/ActivitiesSection";
import TestimonialSection from "@/components/TestimonialSection";
import BookingSection from "@/components/BookingSection";
import CTASection from "@/components/CTASection";
import FAQSection from "@/components/FAQSection";
import ManageBookingSection from "@/components/ManageBookingSection";
import MapSection from "@/components/MapSection";
import Footer from "@/components/Footer";
import MobileBookingBar from "@/components/MobileBookingBar";
import ChatWidget from "@/components/ChatWidget";
import FloatingBookButton from "@/components/FloatingBookButton";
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
      <Navbar />
      <main>
        <HeroSection />
        <ConstructionNotice />
        {lang === "de" ? <GermanVisit /> : <><USPSection /><AboutSection /></>}
        <TentsSection />
        {lang !== "de" && <IncludedSection />}
        <GallerySection />
        {lang === "de" ? <GermanVisit activities /> : <ActivitiesSection />}
        {lang === "sv" && <section className="container max-w-3xl py-14">
          <h2 className="mb-4 font-serif text-3xl">En natt vid kanalen i maj eller september</h2>
          <p className="mb-4">I maj räcker kvällsljuset till en cykeltur efter incheckningen. I september kan du följa slusstrappan ner mot Roxen på morgonen. Se vad som är öppet och vad som ingår under din vistelse.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 font-semibold text-primary underline underline-offset-4">
            <a href="/glamping-i-maj">Glamping i maj</a><a href="/hostglamping">Höstglamping i september</a>
            <a href="/blogg/bergs-slussar-guide">Besöksguide till Bergs slussar</a>
          </div>
        </section>}
        <TestimonialSection />
        <BookingSection />
        {lang !== "de" && <CTASection />}
        <FAQSection />
        <ManageBookingSection />
        <MapSection />
      </main>
      <MobileBookingBar />
      <ChatWidget />
      <FloatingBookButton />
      <Footer />
    </LanguageProvider>
  );
};

export default Index;
