import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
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
import GiftCardTeaser from "@/components/GiftCardTeaser";
import Footer from "@/components/Footer";
import MobileBookingBar from "@/components/MobileBookingBar";
import ChatWidget from "@/components/ChatWidget";
import FloatingBookButton from "@/components/FloatingBookButton";
import { LanguageProvider, type Lang } from "@/i18n/LanguageContext";

interface IndexProps {
  lang?: Lang;
}

/**
 * Ordningen följer köpresan: vad du får (tält, vad som ingår) → bevis (omdömen)
 * → boka. Berättelse, aktiviteter och SEO-text ligger efter bokningen.
 */
const Index = ({ lang = "sv" }: IndexProps) => {
  return (
    <LanguageProvider value={lang}>
      <Navbar />
      <main>
        <HeroSection />
        <USPSection />
        <TentsSection />
        <IncludedSection />
        <TestimonialSection />
        <BookingSection />
        <GallerySection />
        <AboutSection />
        <ActivitiesSection />
        {lang === "sv" && <GiftCardTeaser />}
        <CTASection />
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
