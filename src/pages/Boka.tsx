import { nightlyPrices } from "@/data/season";
import { useEffect, useState } from "react";
import "./Boka.css";
import { useHydrated } from "@/hooks/useHydrated";
import PageHead from "@/components/SiteMetaManager";
import SeasonPrices from "@/components/SeasonPrices";
import { useLocation } from "react-router-dom";
import { BedDouble, Flame, Bath, TreePine, Coffee, Waves, ListPlus, CalendarCheck, KeyRound, MailCheck, ArrowRight, Mail } from "lucide-react";
import BookingWidget from "@/components/BookingWidget";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LanguageProvider, type Lang } from "@/i18n/LanguageContext";
import heroMobile from "@/assets/glamping-sunset-720.webp";
import heroImg from "@/assets/glamping-sunset.jpg";
import TentComparison from "@/components/TentComparison";

const PALETTE = {
  primary: "#413e32",
  text: "#243027",
  cream: "#F6F2E9",
  white: "#FFFDF8",
  sand: "#D7C7AC",
  gold: "#795b37",
};

const COPY = {
  sv: {
    nav: [
      { label: "Om glampingen", href: "#om" },
      { label: "Våra tält", href: "#talten" },
      { label: "Vanliga frågor", href: "#faq" },
    ],
    stickyCta: "Se lediga datum",
    stickyCall: "Mejla oss",
    stickyStrap: "Incheckning från 15.00 · Utcheckning senast 11.00",
    heroEyebrow: "Glamping vid Göta kanal",
    heroPrice: `Säsongen 2027 · ${nightlyPrices()}`,
    bookEyebrow: "Bokning",
    bookTitle: "Boka din vistelse",
    bookLead: "Välj datum och antal gäster för att se lediga tält och aktuellt pris.",
    bookAssurances: [
      "Pris för dina datum",
      "Tillval i bokningen",
      "Bekräftelse via e-post",
      "Digital incheckning",
    ],
    benefitsEyebrow: "Det här ingår",
    benefitsTitle: "Allt för ett lugnare dygn",
    benefits: [
      { title: "Riktiga bäddade sängar", text: "Mjuka madrasser, rena lakan och varma täcken – redo när ni kliver in." },
      { title: "Värme och el i tältet", text: "Värm tältet när kvällen blir sval och ladda telefonen vid sängen." },
      { title: "Handdukar och sänglinne ingår", text: "Inget att packa eller bära – allt finns på plats när ni anländer." },
      { title: "Egen uteplats", text: "Sitt ute med en kopp kaffe och låt morgonen vakna i lugn och ro." },
      { title: "Minikyl i tältet", text: "Ta gärna med egen frukost." },
      { title: "Göta kanal runt hörnet", text: "Slussar, promenadstråk och båtliv ligger bara några steg bort." },
    ],
    compareTents: "Jämför tälten",
    tentGuideTitle: "Vilket tält passar er?",
    tentGuideLead: "Är ni tre eller fyra kan ni välja Sjöbrisretreatet eller Naturkärnan. Bäddsoffan har plats för två. Reser ni två och vill ha en dubbelsäng kan ni välja bland alla tre.",
    tentGuideCta: "Kontrollera tillgänglighet",
    stepsEyebrow: "Så går det till",
    stepsTitle: "Enkel bokning från början till slut",
    steps: [
      { n: "01", title: "Välj datum och tält", text: "Använd bokningskalendern högst upp för att se lediga nätter." },
      { n: "02", title: "Slutför bokningen säkert", text: "Du får en bekräftelse via e-post med dina bokningsuppgifter." },
      { n: "03", title: "Få information inför ankomsten", text: "Vi mejlar incheckningsdetaljer och praktiska tips ett par dagar innan." },
    ],
    stepsOutro: "I bokningsbekräftelsen ser du dina datum och tillval. Spara mejlet så har du uppgifterna till hands inför resan.",
    faqEyebrow: "Vanliga frågor",
    faqTitle: "Bra att veta",
    faqs: [
      { q: "När kan vi checka in?", a: "Incheckning sker från klockan 15:00. Du får en personlig incheckningslänk via e-post med kod och praktisk information innan ankomst." },
      { q: "När behöver vi checka ut?", a: "Utcheckning sker senast klockan 11:00. Sen utcheckning kl. 12 går att välja i mån av plats. Se prislistan vid kalendern." },
      { q: "Finns det toalett och dusch?", a: "Ja, det finns ett servicehus med moderna toaletter och duschar i närheten av tälten." },
      { q: "Kan vi lägga till frukost?", a: "Vi erbjuder inte frukost under 2027. Det finns en minikyl för egen frukost. Dina bokade tillval visas i bokningsbekräftelsen via e-post och på din gästsida." },
      { q: "Får barn bo i tälten?", a: "Ja, barn är varmt välkomna. Tält 1 och 2 har plats för upp till fyra gäster vardera med dubbelsäng och en mindre bäddsoffa för två. Tält 3 har plats för högst två gäster." },
      { q: "Finns det värme och el?", a: "Ja, alla tält har värme och eluttag så att vistelsen blir behaglig oavsett väder." },
      { q: "Hur fungerar incheckningen?", a: "Incheckningen är digital. Ni får en kod via e-post i god tid innan ankomst och kan checka in själva när det passar er." },
      { q: "Finns parkering?", a: "Ni parkerar enklast på den allmänna parkeringen vid Berg (liten avgift). Vill ni parkera gratis finns en pendlarparkering precis vid infarten till Berg." },
    ],
    faqCta: "Boka glamping vid Göta kanal",
    metaTitle: "Boka glamping vid Göta kanal | Bergs Slussar Glamping",
    metaDesc: "Boka ett ombonat glampingtält vid Bergs slussar och Göta kanal. Bäddade sängar, värme, el och smidig direktbokning nära Linköping.",
  },
  en: {
    nav: [
      { label: "About the glamping", href: "#om" },
      { label: "Our tents", href: "#talten" },
      { label: "FAQ", href: "#faq" },
    ],
    stickyCta: "See available dates",
    stickyCall: "Email us",
    stickyStrap: "Check-in from 3 pm · Check-out by 11 am",
    heroEyebrow: "Glamping by the Göta Canal",
    heroPrice: `2027 season · ${nightlyPrices("en")}`,
    bookEyebrow: "Booking",
    bookTitle: "Book your stay",
    bookLead: "Pick dates and number of guests to see available tents and current prices.",
    bookAssurances: [
      "Price for your dates",
      "Extras at booking",
      "Confirmation by email",
      "Self check-in",
    ],
    benefitsEyebrow: "What's included",
    benefitsTitle: "Everything for a calmer stay",
    benefits: [
      { title: "Real made-up beds", text: "Soft mattresses, clean linens and warm duvets – ready the moment you step in." },
      { title: "Heating & electricity", text: "Warm the tent on cool evenings and charge your phone by the bed." },
      { title: "Towels and linens included", text: "Nothing to pack or carry – it's all waiting for you on arrival." },
      { title: "Private terrace", text: "Sit outside with a cup of coffee and let the morning wake up in peace." },
      { title: "Mini fridge in your tent", text: "Bring your own breakfast." },
      { title: "The Göta Canal next door", text: "Locks, walking paths and boat life are just a few steps away." },
    ],
    compareTents: "Compare tents",
    tentGuideTitle: "Which tent fits your group?",
    tentGuideLead: "For three or four guests, choose Sjöbrisretreatet or Naturkärnan. Two guests can share the sofa bed. If you are travelling as a pair and want a double bed, all three tents are an option.",
    tentGuideCta: "Check availability",
    stepsEyebrow: "How it works",
    stepsTitle: "Simple booking from start to finish",
    steps: [
      { n: "01", title: "Pick dates and tent", text: "Use the booking calendar at the top to see available nights." },
      { n: "02", title: "Complete your booking securely", text: "You’ll receive a confirmation email with your booking details." },
      { n: "03", title: "Get info before arrival", text: "We email check-in details and practical tips a few days ahead." },
    ],
    stepsOutro: "Your confirmation lists your dates and booked extras. Keep the email handy for your trip.",
    faqEyebrow: "FAQ",
    faqTitle: "Good to know",
    faqs: [
      { q: "When can we check in?", a: "Check-in is from 3:00 pm. You'll get a personal check-in link by email with your code and practical info before arrival." },
      { q: "When do we need to check out?", a: "Check-out is by 11:00 am. Late check-out at noon is subject to availability. See prices above the calendar." },
      { q: "Are there toilets and showers?", a: "Yes, there's a service house with modern toilets and showers close to the tents." },
      { q: "Can we add breakfast?", a: "Breakfast is not available in 2027. Each tent has a mini fridge for your own breakfast. Your booked extras are listed in your confirmation email and on your guest page." },
      { q: "Are children welcome?", a: "Yes, children are warmly welcome. Tents 1 and 2 accommodate up to four guests each, with a double bed and a small sofa bed for two. Tent 3 accommodates up to two guests." },
      { q: "Is there heating and electricity?", a: "Yes, every tent has heating and power outlets so your stay stays comfortable in any weather." },
      { q: "How does check-in work?", a: "Check-in is digital. You'll get a code by email in good time before arrival and can check in yourself whenever suits you." },
      { q: "Is there parking?", a: "The easiest option is the public parking at Berg (small fee). If you'd rather park for free, there's a commuter lot right at the entrance to Berg." },
    ],
    faqCta: "Book glamping by the Göta Canal",
    metaTitle: "Book glamping by the Göta Canal | Bergs Slussar Glamping",
    metaDesc: "Book a cosy glamping tent at Bergs Locks by the Göta Canal. Made-up beds, heating, electricity and easy direct booking near Linköping.",
  },
  de: {
    nav: [
      { label: "Über das Glamping", href: "#om" },
      { label: "Unsere Zelte", href: "#talten" },
      { label: "Häufige Fragen", href: "#faq" },
    ],
    stickyCta: "Freie Termine ansehen",
    stickyCall: "Schreiben Sie uns",
    stickyStrap: "Check-in ab 15 Uhr · Check-out bis 11 Uhr",
    heroEyebrow: "Glamping am Göta-Kanal",
    heroPrice: `Saison 2027 · ${nightlyPrices("de")}`,
    bookEyebrow: "Buchung",
    bookTitle: "Aufenthalt buchen",
    bookLead: "Wählen Sie Daten und Gästezahl, um verfügbare Zelte und aktuelle Preise zu sehen.",
    bookAssurances: [
      "Preis für Ihren Zeitraum",
      "Extras bei der Buchung",
      "Bestätigung per E-Mail",
      "Digitaler Check-in",
    ],
    benefitsEyebrow: "Das ist inklusive",
    benefitsTitle: "Alles für einen ruhigeren Aufenthalt",
    benefits: [
      { title: "Echte bezogene Betten", text: "Weiche Matratzen, saubere Laken und warme Decken – bereit, wenn Sie eintreten." },
      { title: "Heizung & Strom im Zelt", text: "An kühlen Abenden können Sie das Zelt heizen und Ihr Telefon am Bett laden." },
      { title: "Handtücher und Bettwäsche inklusive", text: "Nichts zu packen oder zu tragen – alles ist bei Ihrer Ankunft vorbereitet." },
      { title: "Eigene Terrasse", text: "Sitzen Sie draußen mit einer Tasse Kaffee und lassen Sie den Morgen in Ruhe erwachen." },
      { title: "Minikühlschrank im Zelt", text: "Bringen Sie gerne Ihr eigenes Frühstück mit." },
      { title: "Göta-Kanal um die Ecke", text: "Schleusen, Wanderwege und Bootsleben sind nur wenige Schritte entfernt." },
    ],
    compareTents: "Zelte vergleichen",
    tentGuideTitle: "Welches Zelt passt zu Ihnen?",
    tentGuideLead: "Für drei oder vier Gäste kommen Sjöbrisretreatet und Naturkärnan infrage. Auf dem Schlafsofa haben zwei Personen Platz. Wenn Sie zu zweit ein Doppelbett wünschen, können Sie zwischen allen drei Zelten wählen.",
    tentGuideCta: "Verfügbarkeit prüfen",
    stepsEyebrow: "So funktioniert es",
    stepsTitle: "Einfache Buchung von Anfang bis Ende",
    steps: [
      { n: "01", title: "Daten und Zelt wählen", text: "Nutzen Sie den Buchungskalender oben, um verfügbare Nächte zu sehen." },
      { n: "02", title: "Buchung sicher abschließen", text: "Sie erhalten eine Bestätigung mit Ihren Buchungsdaten per E-Mail." },
      { n: "03", title: "Infos vor der Ankunft erhalten", text: "Wir senden einige Tage vorher Check-in-Details und praktische Tipps per E-Mail." },
    ],
    stepsOutro: "In der Bestätigung stehen Ihre Reisedaten und gebuchten Extras. Bewahren Sie die E-Mail für Ihre Reise auf.",
    faqEyebrow: "Häufige Fragen",
    faqTitle: "Gut zu wissen",
    faqs: [
      { q: "Wann können wir einchecken?", a: "Check-in ist ab 15:00 Uhr. Sie erhalten vor der Ankunft einen persönlichen Check-in-Link per E-Mail mit Code und praktischen Informationen." },
      { q: "Wann müssen wir auschecken?", a: "Check-out ist bis spätestens 11:00 Uhr. Eine Abreise um 12 Uhr ist je nach Verfügbarkeit möglich. Die Preise finden Sie über dem Kalender." },
      { q: "Gibt es Toiletten und Duschen?", a: "Ja, es gibt ein Servicehaus mit modernen Toiletten und Duschen in der Nähe der Zelte." },
      { q: "Können wir Frühstück hinzufügen?", a: "2027 bieten wir kein Frühstück an. Für Ihr eigenes Frühstück ist ein Minikühlschrank vorhanden. Ihre gebuchten Extras finden Sie in der Buchungsbestätigung per E-Mail und auf Ihrer Gästeseite." },
      { q: "Sind Kinder willkommen?", a: "Ja, Kinder sind herzlich willkommen. Zelt 1 und Zelt 2 bieten jeweils Platz für bis zu vier Gäste, mit einem Doppelbett und einem kleinen Schlafsofa für zwei. Zelt 3 bietet Platz für höchstens zwei Gäste." },
      { q: "Gibt es Heizung und Strom?", a: "Ja, jedes Zelt hat Heizung und Steckdosen, damit Ihr Aufenthalt bei jedem Wetter angenehm bleibt." },
      { q: "Wie funktioniert der Check-in?", a: "Der Check-in ist digital. Sie erhalten einen Code per E-Mail rechtzeitig vor der Ankunft und können selbst einchecken, wann es Ihnen passt." },
      { q: "Gibt es Parkplätze?", a: "Am einfachsten ist der öffentliche Parkplatz in Berg (kleine Gebühr). Wenn Sie kostenlos parken möchten, gibt es einen Pendlerparkplatz direkt an der Einfahrt zu Berg." },
    ],
    faqCta: "Glamping am Göta-Kanal buchen",
    metaTitle: "Glamping am Göta-Kanal buchen | Bergs Slussar Glamping",
    metaDesc: "Buchen Sie ein gemütliches Glamping-Zelt an den Schleusen von Berg am Göta-Kanal. Bezogene Betten, Heizung, Strom und einfache Direktbuchung nahe Linköping.",
  },
};

type Copy = typeof COPY.sv;

const StickyMobileCTA = ({ t }: { t: Copy }) => {
  const [visible, setVisible] = useState(false);
  const [overBooking, setOverBooking] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
      const target = document.getElementById("boka");
      if (target) {
        const rect = target.getBoundingClientRect();
        setOverBooking(rect.top < window.innerHeight && rect.bottom > 0);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (!visible || overBooking) return null;

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      style={{
        background: `${PALETTE.white}f5`,
        backdropFilter: "blur(14px)",
        borderTop: `1px solid ${PALETTE.sand}66`,
        boxShadow: "0 -10px 30px -10px rgba(36,48,39,0.18)",
      }}
    >
      <div className="flex items-center gap-2">
        <a
          href="#boka"
          className="flex-1 flex items-center justify-center gap-2 rounded-full text-[15px] font-medium"
          style={{ background: PALETTE.primary, color: PALETTE.white, minHeight: 52 }}
        >
          {t.stickyCta}
          <ArrowRight size={17} strokeWidth={1.8} />
        </a>
        <a
          href="mailto:hej@goglampingsweden.se"
          aria-label={t.stickyCall}
          className="flex items-center justify-center rounded-full"
          style={{ width: 52, height: 52, border: `1px solid ${PALETTE.primary}55`, color: PALETTE.primary, background: PALETTE.white }}
        >
          <Mail size={18} strokeWidth={1.7} />
        </a>
      </div>
      <p className="text-center text-[11px] mt-1.5" style={{ color: "#4f574f" }}>
        {t.stickyStrap}
      </p>
    </div>
  );
};

const Hero = ({ t }: { t: Copy }) => (
  <header className="boka-intro">
    <div className="boka-layout boka-intro-grid">
      <div className="boka-intro-title">
        <p className="boka-eyebrow">{t.heroEyebrow}</p>
        <h1>{t.bookTitle}</h1>
      </div>
      <p className="boka-intro-price">{t.heroPrice}</p>
      <img
        src={heroMobile}
        srcSet={`${heroMobile} 720w, ${heroImg} 1080w`}
        sizes="(max-width: 600px) 26vw, (max-width: 1200px) 35vw, 390px"
        alt=""
        width={1080}
        height={720}
        className="boka-intro-photo"
      />
    </div>
  </header>
);

const BookingCard = ({ t, notice }: { t: Copy; notice?: string }) => (
  <section id="boka" className="boka-reservation" aria-label={t.bookEyebrow}>
    <div className="boka-layout">
      <div className="boka-reservation-inner">
        <div className="boka-calendar-intro">
          <p>{t.bookLead}</p>
          <a href="#talten">{t.compareTents} <ArrowRight size={16} aria-hidden="true" /></a>
        </div>

        <SeasonPrices compact />
        {notice && <p role="status" className="mb-4 rounded-xl bg-muted p-4">{notice}</p>}
        <BookingWidget />

        <div className="mt-8 md:mt-10 px-3 sm:px-0 pt-6 md:pt-8 border-t grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 text-sm" style={{ borderColor: `${PALETTE.sand}66`, color: "#3a4a3d" }}>
          {[
            { icon: <CalendarCheck size={16} strokeWidth={1.5} />, text: t.bookAssurances[0] },
            { icon: <ListPlus size={16} strokeWidth={1.5} />, text: t.bookAssurances[1] },
            { icon: <MailCheck size={16} strokeWidth={1.5} />, text: t.bookAssurances[2] },
            { icon: <KeyRound size={16} strokeWidth={1.5} />, text: t.bookAssurances[3] },
          ].map((row, i) => (
            <div key={i} className="flex items-center gap-2.5" style={{ color: PALETTE.primary }}>
              {row.icon}
              <span style={{ color: PALETTE.text }}>{row.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

const Benefits = ({ t }: { t: Copy }) => {
  const icons = [
    <BedDouble size={22} strokeWidth={1.3} />,
    <Flame size={22} strokeWidth={1.3} />,
    <Bath aria-hidden="true" size={22} strokeWidth={1.3} />,
    <TreePine size={22} strokeWidth={1.3} />,
    <Coffee size={22} strokeWidth={1.3} />,
    <Waves size={22} strokeWidth={1.3} />,
  ];

  return (
    <section id="om" className="py-24 md:py-32" style={{ background: PALETTE.cream }}>
      <div className="max-w-6xl mx-auto px-6 md:px-8">
        <div className="max-w-2xl mb-14 md:mb-20">
          <p className="boka-eyebrow mb-4" style={{ color: PALETTE.gold }}>{t.benefitsEyebrow}</p>
          <h2 className="text-4xl md:text-5xl leading-tight">{t.benefitsTitle}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12 md:gap-y-16">
          {t.benefits.map((it, i) => (
            <div key={it.title} className="border-t pt-6" style={{ borderColor: `${PALETTE.primary}33` }}>
              <div style={{ color: PALETTE.primary }} className="mb-4">{icons[i]}</div>
              <h3 className="text-2xl mb-2">{it.title}</h3>
              <p className="text-[15px] leading-relaxed" style={{ color: "#3a4a3d" }}>{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const TentGuide = ({ t, lang }: { t: Copy; lang: Lang }) => (
  <section id="talten" aria-labelledby="tent-guide-title" className="scroll-mt-20 py-16 md:py-24" style={{ background: PALETTE.white }}>
    <div className="max-w-4xl mx-auto px-6 md:px-8">
      <h2 id="tent-guide-title" className="text-4xl md:text-5xl leading-tight mb-4">{t.tentGuideTitle}</h2>
      <p className="max-w-2xl text-base md:text-lg leading-relaxed">{t.tentGuideLead}</p>
      <TentComparison lang={lang} />
      <a href="#boka" className="inline-flex items-center rounded-full px-6 py-3 text-sm font-medium border"
        style={{ borderColor: PALETTE.primary, color: PALETTE.primary, minHeight: 48 }}>
        {t.tentGuideCta}
      </a>
    </div>
  </section>
);

const Steps = ({ t }: { t: Copy }) => (
  <section className="py-24 md:py-32" style={{ background: PALETTE.primary, color: PALETTE.white }}>
    <div className="max-w-6xl mx-auto px-6 md:px-8">
      <div className="max-w-2xl mb-14 md:mb-20">
        <p className="boka-eyebrow mb-4" style={{ color: PALETTE.sand }}>{t.stepsEyebrow}</p>
        <h2 className="text-4xl md:text-5xl leading-tight" style={{ color: PALETTE.white }}>
          {t.stepsTitle}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-14 mb-14">
        {t.steps.map((s) => (
          <div key={s.n}>
            <div className="text-5xl mb-4" style={{ color: PALETTE.sand }}>{s.n}</div>
            <h3 className="text-2xl mb-3" style={{ color: PALETTE.white }}>{s.title}</h3>
            <p className="text-[15px] leading-relaxed" style={{ color: "#FFFDF8cc" }}>{s.text}</p>
          </div>
        ))}
      </div>

      <p className="text-base max-w-2xl" style={{ color: "#FFFDF8cc" }}>
        {t.stepsOutro}
      </p>
    </div>
  </section>
);

const FAQ = ({ t }: { t: Copy }) => {
  return (
    <section id="faq" className="py-24 md:py-32" style={{ background: PALETTE.cream }}>
      <div className="max-w-3xl mx-auto px-6 md:px-8">
        <p className="boka-eyebrow mb-4" style={{ color: PALETTE.gold }}>{t.faqEyebrow}</p>
        <h2 className="text-4xl md:text-5xl mb-12">{t.faqTitle}</h2>

        <div className="divide-y" style={{ borderColor: `${PALETTE.primary}33` }}>
          {t.faqs.map(f => <details key={f.q} className="border-b py-5">
            <summary className="cursor-pointer font-serif text-xl">{f.q}</summary>
            <p className="pt-4 leading-relaxed">{f.a}</p>
          </details>)}
        </div>

        <div className="mt-14 text-center">
          <a
            href="#boka"
            className="inline-flex items-center rounded-full px-7 py-4 text-base font-medium"
            style={{ background: PALETTE.primary, color: PALETTE.white, minHeight: 52 }}
          >
            {t.faqCta}
          </a>
        </div>
      </div>
    </section>
  );
};

interface BokaProps {
  lang?: Lang;
}

const Boka = ({ lang: initialLang }: BokaProps = {}) => {
  const lang = initialLang ?? "sv";
  const location = useLocation();
  const hydrated = useHydrated();
  const cancelled = hydrated && new URLSearchParams(location.search).get("payment") === "cancelled";
  const t = COPY[lang];

  return (
      <LanguageProvider value={lang}>
        <PageHead title={t.metaTitle} description={t.metaDesc} />

        <div className="boka-page">
          <Navbar solid sectionLinks={t.nav} />
          <main id="main-content" tabIndex={-1}>
            <Hero t={t} />
            <BookingCard t={t} notice={cancelled ? {
              sv: "Du avbröt betalningen. Tältet kan vara reserverat i upp till 31 minuter från det att du öppnade kassan. Kontrollera betalningsstatus nedan innan du bokar på nytt.",
              en: "You left checkout. A tent held for payment is reserved for up to 31 minutes from the start of checkout.",
              de: "Sie haben die Zahlung verlassen. Das Zelt bleibt ab Zahlungsbeginn bis zu 31 Minuten reserviert.",
            }[lang] : undefined} />
            <Benefits t={t} />
            <TentGuide t={t} lang={lang} />
            <Steps t={t} />
            <FAQ t={t} />
          </main>
          <Footer />
          <StickyMobileCTA t={t} />
        </div>
      </LanguageProvider>

  );
};

export default Boka;
