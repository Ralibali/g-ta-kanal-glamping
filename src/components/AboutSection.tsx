import { Bed, Thermometer, ShowerHead, Plug, Snowflake, ParkingCircle } from "lucide-react";
import { Link } from "react-router-dom";
import aboutImg from "@/assets/glamping-sunset.webp";
import aboutImg2 from "@/assets/glamping-interior-cozy.webp";
import ScrollReveal from "./ScrollReveal";
import { useLang } from "@/i18n/LanguageContext";

const COPY = {
  sv: {
    eyebrow: "Om upplevelsen",
    title: "Glamping Bergs Slussar",
    titleSub: "– natur, kanal och riktiga sängar",
    p1: "Välkommen till Bergs Slussar Glamping – tre ombonade tält vid Göta kanal i Vreta Kloster, en kort bilresa från Linköping. Du sover gott i en bäddad säng under tältduken, med slusstrappan, Roxen och en av Sveriges vackraste kanalmiljöer alldeles utanför.",
    p2: "Tälten har värme, el, minikylskåp och fläkt. Sänglinne och handdukar ligger framme, och servicehuset med dusch och toalett finns på området. Ett lugnt och naturnära alternativ för par, familjer och weekendgäster som vill ha komfort utan att tappa kontakten med naturen.",
    p3: "Vare sig du letar efter boende vid Bergs Slussar, en övernattning vid Göta kanal eller en lugn weekend nära Linköping är det här en plats att varva ner på.",
    features: ["Bekväma dubbelsängar", "Värme i tältet", "Minikylskåp", "Dusch & toalett", "El & laddning", "Parkering nära"],
    imgAlt: "Solnedgång över ängen vid Roxen och Bergs slussar",
    imgAlt2: "Inredning i glampingtält vid Bergs Slussar – dubbelsäng och ombonad miljö",
  },
  en: {
    eyebrow: "About the experience",
    title: "Glamping at Bergs Slussar",
    titleSub: "– nature, canal and real beds",
    p1: "Welcome to Bergs Slussar Glamping – three cosy tents by the Göta Canal in Vreta Kloster, a short drive from Linköping. You sleep in a real, made-up bed under canvas, with the lock staircase, Lake Roxen and one of Sweden's most beautiful canal settings right outside.",
    p2: "The tents have heating, electricity, a mini fridge and a fan. Bed linen and towels are laid out, and the service house with shower and toilet is on site. A calm, nature-close stay for couples, families and weekend guests who want comfort without losing touch with nature.",
    p3: "Whether you're looking for a place to stay at Bergs Slussar, a night by the Göta Canal or a quiet weekend near Linköping – this is a place to slow down.",
    features: ["Comfortable double beds", "Heated tents", "Mini fridge", "Shower & toilet", "Electricity & charging", "Parking nearby"],
    imgAlt: "Sunset over the meadow by Lake Roxen and Bergs Locks",
    imgAlt2: "Inside a glamping tent at Bergs Slussar – double bed and cosy interior",
  },
  de: {
    eyebrow: "Das Erlebnis",
    title: "Glamping an den Bergs Slussar",
    titleSub: "– Natur, Kanal und echte Betten",
    p1: "Willkommen bei Bergs Slussar Glamping – drei gemütliche Zelte am Göta-Kanal in Vreta Kloster, nur eine kurze Autofahrt von Linköping entfernt. Sie schlafen in einem echten, bezogenen Bett unter dem Zeltdach – mit der Schleusentreppe, dem See Roxen und einer der schönsten Kanallandschaften Schwedens direkt vor der Tür.",
    p2: "Die Zelte haben Heizung, Strom, Minikühlschrank und Ventilator. Bettwäsche und Handtücher liegen bereit, das Servicehaus mit Dusche und WC befindet sich auf dem Gelände. Ein ruhiger, naturnaher Aufenthalt für Paare, Familien und Wochenendgäste, die Komfort mit Natur verbinden möchten.",
    p3: "Ob Unterkunft an den Bergs Slussar, eine Nacht am Göta-Kanal oder ein ruhiges Wochenende bei Linköping – hier können Sie abschalten.",
    features: ["Bequeme Doppelbetten", "Beheizte Zelte", "Minikühlschrank", "Dusche & WC", "Strom & Laden", "Parkplatz in der Nähe"],
    imgAlt: "Sonnenuntergang über der Wiese am Roxen und den Bergs-Schleusen",
    imgAlt2: "Im Glamping-Zelt an den Bergs Slussar – Doppelbett und gemütliche Einrichtung",
  },
};

const ICONS = [Bed, Thermometer, Snowflake, ShowerHead, Plug, ParkingCircle];

const AboutSection = () => {
  const lang = useLang();
  const c = COPY[lang];

  return (
    <section id="om-oss" className="py-24 md:py-32 overflow-hidden" style={{ background: "var(--section-gradient)" }}>
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <ScrollReveal className="order-2 lg:order-1">
            <p className="text-accent font-sans text-sm tracking-[0.2em] uppercase mb-4 font-semibold">{c.eyebrow}</p>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-8 leading-tight">
              {c.title}
              <span className="block italic font-normal text-accent">{c.titleSub}</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">{c.p1}</p>
            <p className="text-muted-foreground leading-relaxed mb-6">{c.p2}</p>
            <p className="text-muted-foreground leading-relaxed mb-10">{c.p3}</p>

            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              {c.features.map((label, index) => {
                const Icon = ICONS[index];
                return (
                  <li key={label} className="flex items-center gap-3 bg-card rounded-xl p-3.5 border border-border/50">
                    <Icon className="text-primary shrink-0" size={18} aria-hidden="true" />
                    <span className="text-sm font-medium text-foreground">{label}</span>
                  </li>
                );
              })}
            </ul>
          </ScrollReveal>

          <ScrollReveal className="order-1 lg:order-2" delay={150}>
            <div className="relative">
              <img
                src={aboutImg}
                alt={c.imgAlt}
                width={1080}
                height={1080}
                className="rounded-3xl shadow-2xl w-full object-cover aspect-[4/5]"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute -bottom-8 -left-8 w-2/5 hidden md:block">
                <img
                  src={aboutImg2}
                  alt={c.imgAlt2}
                  width={1080}
                  height={1080}
                  className="rounded-2xl shadow-xl border-4 border-background object-cover aspect-square"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 border-2 border-accent/30 rounded-3xl -z-10" />
            </div>
          </ScrollReveal>
        </div>

        {lang === "sv" && (
          <div className="max-w-3xl mx-auto mt-20 space-y-12">
            <ScrollReveal>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  Boende vid Bergs Slussar – nära natur, kanal och Linköping
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Bergs Slussar är en av Göta kanals mest besökta platser. Slusstrappan, kanalvattnet, Roxen och de gröna kullarna runt omkring skapar en miljö som är svår att hitta någon annanstans. Hos oss bor du mitt i den miljön, med slussarna inom gångavstånd. Läs mer om vårt{" "}
                  <Link to="/boende-bergs-slussar" className="text-accent font-medium underline underline-offset-4 hover:no-underline">
                    boende vid Bergs Slussar
                  </Link>
                  .
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Samtidigt har du Linköping inom femton minuters bilresa – en lugn bas att återvända till efter en dag på utflykt. Vill du bara stanna en natt? Se vår sida om{" "}
                  <Link to="/overnattning-bergs-slussar" className="text-accent font-medium underline underline-offset-4 hover:no-underline">
                    övernattning vid Bergs Slussar
                  </Link>
                  .
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Glamping vid Göta kanal med bekvämligheter</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Vår glamping vid Göta kanal är gjord för dig som vill vara nära naturen utan att kompromissa med sömnen. Tälten har bäddade sängar, värme, el, minikylskåp och fläkt. Sänglinne och handdukar är framlagda, kaffe och te står framme och en flaska vatten väntar på bordet. Servicehuset med dusch och toalett ligger cirka 150 meter från tälten.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Frukost från Boställets Vedugnsbageri kan bokas som tillval. Det praktiska är förberett, så att du kan fokusera på utsikten, promenaderna och stillheten. Läs mer om{" "}
                  <Link to="/glamping-gota-kanal" className="text-accent font-medium underline underline-offset-4 hover:no-underline">
                    glamping vid Göta kanal
                  </Link>{" "}
                  eller{" "}
                  <Link to="/glamping-linkoping" className="text-accent font-medium underline underline-offset-4 hover:no-underline">
                    glamping nära Linköping
                  </Link>
                  .
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal>
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">För par, familjer och weekendgäster</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Tält 1, Sjöbrisretreatet, och tält 2, Naturkärnan, har plats för upp till fyra gäster med dubbelsäng och en mindre bäddsoffa för två. Tält 3, Lugnets yta, har plats för högst två gäster. Här kan par, familjer eller vänner välja ett tält som passar sällskapet.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  För en weekend nära Linköping fungerar två nätter ofta bäst – då hinner du med en kvällspromenad längs kanalen, en cykeltur eller ett dopp i Roxen och en lugn morgon med kaffet i handen. Planerar ni en parhelg? Läs om en{" "}
                  <Link to="/romantisk-weekend-ostergotland" className="text-accent font-medium underline underline-offset-4 hover:no-underline">
                    romantisk weekend i Östergötland
                  </Link>
                  .
                </p>
              </div>
            </ScrollReveal>
          </div>
        )}
      </div>
    </section>
  );
};

export default AboutSection;
