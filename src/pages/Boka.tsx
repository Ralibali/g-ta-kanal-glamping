import { useEffect, useState } from "react";
import "./Boka.css";
import PageHead from "@/components/SiteMetaManager";
import { bookUrl, rate } from "@/data/lodging";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Leaf, BedDouble, Flame, Sparkles, TreePine, Coffee, Waves, ShieldCheck, CalendarCheck, MailCheck, ArrowRight, Mail } from "lucide-react";
import BookingWidget from "@/components/BookingWidget";
import Footer from "@/components/Footer";
import { LanguageProvider, type Lang } from "@/i18n/LanguageContext";
import heroImg from "@/assets/glamping-exterior-deck.jpg";
import editorialA from "@/assets/img_9376.webp";
import editorialB from "@/assets/glamping-interior-beds.jpg";
import editorialC from "@/assets/glamping-night-lights.jpg";

const PALETTE = {
  // Every booking action, here and inside the StayBoost booking, uses this colour.
  book: "#173D2E",
  primary: "#617457",
  text: "#243027",
  cream: "#F6F2E9",
  white: "#FFFDF8",
  sand: "#D7C7AC",
  gold: "#B59465",
};

type BokaLang = "sv" | "en" | "de";

const COPY = {
  sv: {
    nav: [
      { label: "Om glampingen", href: "#om" },
      { label: "Våra tält", href: "#talten" },
      { label: "Vanliga frågor", href: "#faq" },
    ],
    navBook: "Boka din vistelse",
    navBookShort: "Boka",
    menuOpen: "Öppna meny",
    menuClose: "Stäng meny",
    stickyCta: "Se lediga datum",
    stickyCall: "Mejla oss",
    stickyStrap: "Direktbokning · Bästa pris · Bekräftelse direkt",
    heroTitle1: "Sov mjukt.",
    heroTitle2: "Vakna vid vattnet.",
    heroLead: "Ombonade glampingtält med bäddade sängar, värme och el – mitt vid Bergs slussar, 15 minuter från Linköping.",
    heroPrice: `Från ${rate("sv")} kr per natt för en vuxen`,
    heroAlt: "Glampingtält med öppen dörr och trädäck vid Bergs slussar",
    heroChip1: "Bäddade sängar",
    bookTitle: "Hitta din vistelse",
    editorialAlt: "Vägen genom ängen till de tre tälten vid Bergs slussar",
    bookAssurances: [
      "Direkt bekräftelse",
      "Säker betalning",
      "Bästa tillgängliga direktpris",
      "Personlig incheckning",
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
    editorialEyebrow: "Tre tält",
    editorialTitle: "Tre tält. En alldeles särskild plats.",
    editorialLead: "Här bor ni nära både naturen, kanalen och Bergs slussars restauranger och promenadstråk. Tälten är ombonade för en bekväm vistelse utan att känslan av natur försvinner.",
    editorialCta: "Kontrollera tillgänglighet",
    stepsEyebrow: "Så går det till",
    stepsTitle: "Enkel bokning från början till slut",
    steps: [
      { n: "01", title: "Välj datum och tält", text: "Använd bokningskalendern högst upp för att se lediga nätter." },
      { n: "02", title: "Slutför bokningen säkert", text: "Direkt bekräftelse på e-post med all information om din vistelse." },
      { n: "03", title: "Få information inför ankomsten", text: "Vi mejlar incheckningsdetaljer och praktiska tips ett par dagar innan." },
    ],
    stepsOutro: "Efter bokningen får gästen en direkt bekräftelse. När ankomstdagen närmar sig får gästen information om incheckning, tält och praktiska detaljer.",
    faqEyebrow: "Vanliga frågor",
    faqTitle: "Bra att veta",
    faqs: [
      { q: "När kan vi checka in?", a: "Incheckning sker från klockan 15:00. Du får en personlig incheckningslänk via e-post med kod och praktisk information innan ankomst." },
      { q: "När behöver vi checka ut?", a: "Utcheckning sker senast klockan 11:00. Vill ni stanna längre kan sen utcheckning ofta läggas till mot en tilläggsavgift." },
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
    navBook: "Book your stay",
    navBookShort: "Book",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    stickyCta: "See available dates",
    stickyCall: "Email us",
    stickyStrap: "Direct booking · Best price · Instant confirmation",
    heroTitle1: "Sleep softly.",
    heroTitle2: "Wake up by the water.",
    heroLead: "Cosy glamping tents with made-up beds, heating and electricity – right by Bergs Locks, 15 minutes from Linköping.",
    heroPrice: `From SEK ${rate("en")} per night for one adult`,
    heroAlt: "Glamping tent with an open door and a wooden deck at Bergs Locks",
    heroChip1: "Made-up beds",
    bookTitle: "Find your stay",
    editorialAlt: "The path through the meadow to the three tents at Bergs Locks",
    bookAssurances: [
      "Instant confirmation",
      "Secure payment",
      "Best available direct price",
      "Personal check-in",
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
    editorialEyebrow: "Three tents",
    editorialTitle: "Three tents. One very special place.",
    editorialLead: "You stay close to nature, the canal and the restaurants and walking paths of Bergs Locks. The tents are cosy for a comfortable stay without losing the feeling of being outdoors.",
    editorialCta: "Check availability",
    stepsEyebrow: "How it works",
    stepsTitle: "Simple booking from start to finish",
    steps: [
      { n: "01", title: "Pick dates and tent", text: "Use the booking calendar at the top to see available nights." },
      { n: "02", title: "Complete your booking securely", text: "Instant email confirmation with all the details about your stay." },
      { n: "03", title: "Get info before arrival", text: "We email check-in details and practical tips a few days ahead." },
    ],
    stepsOutro: "After booking, you get an instant confirmation. As arrival approaches, we send information about check-in, your tent and practical details.",
    faqEyebrow: "FAQ",
    faqTitle: "Good to know",
    faqs: [
      { q: "When can we check in?", a: "Check-in is from 3:00 pm. You'll get a personal check-in link by email with your code and practical info before arrival." },
      { q: "When do we need to check out?", a: "Check-out is by 11:00 am. If you'd like to stay longer, late check-out can often be added for a small fee." },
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
    navBook: "Aufenthalt buchen",
    navBookShort: "Buchen",
    menuOpen: "Menü öffnen",
    menuClose: "Menü schließen",
    stickyCta: "Verfügbare Daten ansehen",
    stickyCall: "Schreiben Sie uns",
    stickyStrap: "Direktbuchung · Bester Preis · Sofortige Bestätigung",
    heroTitle1: "Weich schlafen.",
    heroTitle2: "Am Wasser aufwachen.",
    heroLead: "Gemütliche Glamping-Zelte mit bezogenen Betten, Heizung und Strom – direkt an den Schleusen von Berg, 15 Minuten von Linköping entfernt.",
    heroPrice: `Ab ${rate("de")} SEK pro Nacht für einen Erwachsenen`,
    heroAlt: "Glamping-Zelt mit offener Tür und Holzdeck an den Schleusen von Berg",
    heroChip1: "Bezogene Betten",
    bookTitle: "Finden Sie Ihren Aufenthalt",
    editorialAlt: "Der Weg über die Wiese zu den drei Zelten an den Schleusen von Berg",
    bookAssurances: [
      "Sofortige Bestätigung",
      "Sichere Zahlung",
      "Bester verfügbarer Direktpreis",
      "Persönlicher Check-in",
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
    editorialEyebrow: "Drei Zelte",
    editorialTitle: "Drei Zelte. Ein ganz besonderer Ort.",
    editorialLead: "Sie wohnen nah an der Natur, am Kanal und an den Restaurants und Spazierwegen der Schleusen von Berg. Die Zelte sind gemütlich für einen komfortablen Aufenthalt, ohne dass das Naturgefühl verloren geht.",
    editorialCta: "Verfügbarkeit prüfen",
    stepsEyebrow: "So funktioniert es",
    stepsTitle: "Einfache Buchung von Anfang bis Ende",
    steps: [
      { n: "01", title: "Daten und Zelt wählen", text: "Nutzen Sie den Buchungskalender oben, um verfügbare Nächte zu sehen." },
      { n: "02", title: "Buchung sicher abschließen", text: "Sofortige Bestätigung per E-Mail mit allen Details zu Ihrem Aufenthalt." },
      { n: "03", title: "Infos vor der Ankunft erhalten", text: "Wir senden einige Tage vorher Check-in-Details und praktische Tipps per E-Mail." },
    ],
    stepsOutro: "Nach der Buchung erhalten Sie eine sofortige Bestätigung. Wenn der Ankunftstag näher rückt, senden wir Informationen zum Check-in, Ihrem Zelt und praktische Details.",
    faqEyebrow: "Häufige Fragen",
    faqTitle: "Gut zu wissen",
    faqs: [
      { q: "Wann können wir einchecken?", a: "Check-in ist ab 15:00 Uhr. Sie erhalten vor der Ankunft einen persönlichen Check-in-Link per E-Mail mit Code und praktischen Informationen." },
      { q: "Wann müssen wir auschecken?", a: "Check-out ist bis spätestens 11:00 Uhr. Wenn Sie länger bleiben möchten, kann oft ein später Check-out gegen einen kleinen Aufpreis hinzugefügt werden." },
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

const Header = ({ t, lang, onLang }: { t: Copy; lang: BokaLang; onLang: (l: BokaLang) => void }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The page opens on a light ground, so the header is solid from the start. It
  // stays in the flow at a fixed height, so the title below is never covered,
  // even when the name wraps on a narrow phone.
  const textColor = PALETTE.text;

  return (
    <header
      className="sticky top-0 inset-x-0 z-50 transition-shadow duration-500"
      style={{
        background: PALETTE.white,
        borderBottom: `1px solid ${PALETTE.sand}66`,
        boxShadow: scrolled ? "0 6px 30px rgba(36,48,39,0.06)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 min-[360px]:px-5 md:px-8 py-4 flex items-center justify-between gap-2">
        <Link to={lang === "en" ? "/en" : lang === "de" ? "/de" : "/"} className="flex min-w-0 items-center gap-2 min-[360px]:gap-2.5" style={{ color: textColor }}>
          <Leaf size={20} strokeWidth={1.6} />
          <span className="font-serif text-lg md:text-xl tracking-tight" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 500 }}>
            Bergs Slussar Glamping
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-9">
          {t.nav.map((l) => (
            <a key={l.href} href={l.href} className="text-sm hover:opacity-70 transition-opacity" style={{ color: textColor }}>
              {l.label}
            </a>
          ))}
          <div className="flex items-center gap-1 text-xs" style={{ color: textColor }}>
            {(["sv", "en", "de"] as BokaLang[]).map((l) => (
              <button
                key={l}
                onClick={() => onLang(l)}
                className={`px-2 py-0.5 rounded-full border ${lang === l ? "font-semibold" : "opacity-70"}`}
                style={{ borderColor: `${textColor}55` }}
                aria-pressed={lang === l}
              >{l.toUpperCase()}</button>
            ))}
          </div>
          <a
            href="#boka"
            className="inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium transition-all hover:brightness-125"
            style={{ background: PALETTE.book, color: PALETTE.white }}
          >
            {t.navBook}
          </a>
        </nav>

        <div className="md:hidden flex shrink-0 items-center gap-1.5 min-[360px]:gap-2">
          <div className="flex items-center gap-1 text-[11px]" style={{ color: textColor }}>
            {(["sv", "en", "de"] as BokaLang[]).map((l) => (
              <button key={l} onClick={() => onLang(l)} className={`px-1.5 py-0.5 rounded-full border ${lang === l ? "font-semibold" : "opacity-70"}`} style={{ borderColor: `${textColor}55` }} aria-pressed={lang === l}>{l.toUpperCase()}</button>
            ))}
          </div>
          <a href="#boka" className="rounded-full px-4 py-2 text-sm font-medium" style={{ background: PALETTE.book, color: PALETTE.white }}>
            {t.navBookShort}
          </a>
          <button
            onClick={() => setOpen(!open)}
            aria-label={open ? t.menuClose : t.menuOpen}
            className="p-2 rounded-md"
            style={{ color: textColor }}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden absolute inset-x-0 top-full" style={{ background: PALETTE.white, borderTop: `1px solid ${PALETTE.sand}55`, boxShadow: "0 16px 30px -18px rgba(36,48,39,0.35)" }}>
          <div className="px-6 py-5 flex flex-col gap-4">
            {t.nav.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="text-base py-2"
                style={{ color: PALETTE.text, minHeight: 48 }}
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

const StickyMobileCTA = ({ t }: { t: Copy }) => {
  const [visible, setVisible] = useState(false);
  const [overBooking, setOverBooking] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
      const target = document.getElementById("boka");
      if (target) {
        const rect = target.getBoundingClientRect();
        setOverBooking(rect.top < window.innerHeight * 0.6 && rect.bottom > window.innerHeight * 0.2);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
          style={{ background: PALETTE.book, color: PALETTE.white, minHeight: 52 }}
        >
          {t.stickyCta}
          <ArrowRight size={17} strokeWidth={1.8} />
        </a>
        <a
          href="mailto:hej@goglampingsweden.se"
          aria-label={t.stickyCall}
          className="flex items-center justify-center rounded-full"
          style={{ width: 52, height: 52, border: `1px solid ${PALETTE.text}33`, color: PALETTE.text, background: PALETTE.white }}
        >
          <Mail size={18} strokeWidth={1.7} />
        </a>
      </div>
      <p className="text-center text-[11px] mt-1.5" style={{ color: "#3a4a3d99" }}>
        {t.stickyStrap}
      </p>
    </div>
  );
};

// The tent with its door open, nothing laid over it. A wide frame on a computer;
// on a phone a 4:3 crop that still shows the door, with the dates directly below.
const Hero = ({ t }: { t: Copy }) => (
  <section aria-labelledby="boka-title">
    <div className="max-w-[1180px] mx-auto sm:px-6">
      <div className="px-5 pt-5 pb-4 sm:px-0 md:grid md:grid-cols-12 md:items-end md:gap-10 md:pt-10 md:pb-7">
        <h1 id="boka-title" className="md:col-span-7 text-[2.25rem] leading-[1.05] sm:text-5xl md:text-6xl lg:text-[4.25rem]">
          {t.heroTitle1}
          <br />
          <em style={{ fontStyle: "italic" }}>{t.heroTitle2}</em>
        </h1>
        <div className="md:col-span-5 mt-2 md:mt-0">
          <p className="hidden md:block text-lg leading-relaxed mb-3" style={{ color: "#3a4a3d" }}>{t.heroLead}</p>
          <p className="text-[15px] md:text-base font-semibold" style={{ color: PALETTE.text }}>{t.heroPrice}</p>
        </div>
      </div>
      <img
        src={heroImg}
        alt={t.heroAlt}
        width={1080}
        height={1080}
        fetchPriority="high"
        decoding="async"
        className="block w-full aspect-[4/3] object-cover object-[50%_18%] sm:rounded-[24px] md:aspect-[9/4] md:object-[46%_9%]"
      />
    </div>
  </section>
);

const BookingCard = ({ t, notice }: { t: Copy; notice?: string }) => (
  <section id="boka" aria-labelledby="boka-booking-title" className="relative mt-2 mb-16 scroll-mt-20 sm:mt-4 md:mt-6 md:mb-24">
    <h2 id="boka-booking-title" className="sr-only">{t.bookTitle}</h2>
    <div className="max-w-[1180px] mx-auto px-2 sm:px-6">
      <div
        className="rounded-[24px] px-0 pb-5 sm:p-6 md:p-8"
        style={{ background: PALETTE.white }}
      >
        {notice && <p role="status" className="mb-4 rounded-xl bg-muted p-4">{notice}</p>}
        <BookingWidget />

        <div className="mt-8 md:mt-10 px-3 sm:px-0 pt-6 md:pt-8 border-t grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 text-sm" style={{ borderColor: `${PALETTE.sand}66`, color: "#3a4a3d" }}>
          {[
            { icon: <CalendarCheck size={16} strokeWidth={1.5} />, text: t.bookAssurances[0] },
            { icon: <ShieldCheck size={16} strokeWidth={1.5} />, text: t.bookAssurances[1] },
            { icon: <Sparkles size={16} strokeWidth={1.5} />, text: t.bookAssurances[2] },
            { icon: <MailCheck size={16} strokeWidth={1.5} />, text: t.bookAssurances[3] },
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
    <Sparkles size={22} strokeWidth={1.3} />,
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

const Editorial = ({ t }: { t: Copy }) => (
  <section id="talten" className="py-24 md:py-32" style={{ background: PALETTE.white }}>
    <div className="max-w-6xl mx-auto px-6 md:px-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-end">
        <div className="md:col-span-5 md:pb-12">
          <p className="boka-eyebrow mb-4" style={{ color: PALETTE.gold }}>{t.editorialEyebrow}</p>
          <h2 className="text-4xl md:text-5xl leading-tight mb-5">{t.editorialTitle}</h2>
          <p className="text-base md:text-lg leading-relaxed mb-8" style={{ color: "#3a4a3d" }}>
            {t.editorialLead}
          </p>
          <a
            href="#boka"
            className="inline-flex items-center rounded-full px-6 py-3 text-sm font-medium border transition-colors"
            style={{ borderColor: PALETTE.book, color: PALETTE.book, minHeight: 48 }}
          >
            {t.editorialCta}
          </a>
        </div>

        <div className="md:col-span-7 grid grid-cols-6 gap-4 md:gap-5">
          <div className="col-span-6">
            <img src={editorialA} alt={t.editorialAlt} loading="lazy" width={1200} height={900} className="w-full h-[280px] md:h-[420px] object-cover object-[60%_50%] rounded-[20px]" />
          </div>
          <div className="col-span-3">
            <img src={editorialB} alt={t.heroChip1} loading="lazy" width={800} height={800} className="w-full h-[180px] md:h-[260px] object-cover rounded-[20px]" />
          </div>
          <div className="col-span-3">
            <img src={editorialC} alt={t.editorialTitle} loading="lazy" width={800} height={800} className="w-full h-[180px] md:h-[260px] object-cover rounded-[20px]" />
          </div>
        </div>
      </div>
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
            <div className="font-serif text-5xl mb-4" style={{ fontFamily: "'Cormorant Garamond', serif", color: PALETTE.sand }}>{s.n}</div>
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
            style={{ background: PALETTE.book, color: PALETTE.white, minHeight: 52 }}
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
  const navigate = useNavigate();
  const cancelled = new URLSearchParams(useLocation().search).get("payment") === "cancelled";
  const t = COPY[lang];

  return (
      <LanguageProvider value={lang}>
        <PageHead title={t.metaTitle} description={t.metaDesc} />

        <div className="boka-page">
          <Header t={t} lang={lang} onLang={next => navigate(bookUrl(next))} />
          <main>
            <Hero t={t} />
            <BookingCard t={t} notice={cancelled ? {
              sv: "Du lämnade betalningen. Ett tält som reserverats i kassan hålls i högst 31 minuter från det att betalningen startade.",
              en: "You left checkout. A tent held for payment is reserved for up to 31 minutes from the start of checkout.",
              de: "Sie haben die Zahlung verlassen. Das Zelt bleibt ab Zahlungsbeginn bis zu 31 Minuten reserviert.",
            }[lang] : undefined} />
            <Benefits t={t} />
            <Editorial t={t} />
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
