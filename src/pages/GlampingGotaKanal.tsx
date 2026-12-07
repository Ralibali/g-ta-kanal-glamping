import PageHead from "@/components/SiteMetaManager";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Waves, Footprints, Ship, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import LandingPhotos from "@/components/LandingPhotos";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/i18n/LanguageContext";

const GlampingGotaKanal = () => {


  return (
    <LanguageProvider value="sv">
      <PageHead title="Glamping vid Göta kanal" description="Bo vid kanalen i Berg. Sov i ett uppvärmt tält med bäddad säng och upptäck dragvägen, gästhamnen och slusstrappan till fots." /><Navbar solid />
      <main className="pt-24">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Glamping vid Göta kanal – Bergs Slussar, Östergötland",
          "url": "https://goglampingsweden.se/glamping-gota-kanal",
          "breadcrumb": {
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Hem", "item": "https://goglampingsweden.se/" },
              { "@type": "ListItem", "position": 2, "name": "Glamping vid Göta kanal", "item": "https://goglampingsweden.se/glamping-gota-kanal" }
            ]
          }
        })}} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "TouristAttraction",
          "name": "Bergs Slussar",
          "description": "Bergs slussar är en slusstrappa med sju slussar längs Göta kanal i Östergötland. En av kanalens mest besökta platser.",
          "url": "https://goglampingsweden.se/glamping-gota-kanal",
          "address": {
            "@type": "PostalAddress",
            "addressLocality": "Vreta Kloster",
            "addressRegion": "Östergötland",
            "addressCountry": "SE"
          },
          "touristType": ["Glamping", "Kanalturism", "Naturturism"]
        })}} />

        <article className="container max-w-3xl py-12 md:py-20">
          <nav className="text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-primary transition-colors">Hem</Link>
            <span className="mx-2">›</span>
            <span className="text-foreground">Glamping vid Göta kanal</span>
          </nav>

          <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              Glamping vid Göta kanal – Sov direkt intill slussarna
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Tänk dig att vakna till ljudet av vatten som forslar genom historiska slussar, omgiven av Östergötlands gröna landskap. Bergs Slussar Glamping ger dig precis den upplevelsen – komfortabla tält med alla bekvämligheter, placerade alldeles intill en av Göta kanals mest ikoniska platser.
            </p>

            <LandingPhotos />
            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Göta kanals historia och Bergs Slussar</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Göta kanal går från Sjötorp vid Vänern till Mem vid Östersjön. Berg ligger på den östra delen av kanalen, där båtarna passerar mellan sjön Roxen och gästhamnen. De sju slussarna i Carl Johans slusstrappa tar tillsammans upp en höjdskillnad på 18,8 meter. Gå från hamnen ner mot sjön så följer du hela trappan till fots.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Våra tält står vid Oscars slussar, en dubbelsluss väster om gästhamnen. Här kan du se en båt passera nära tältet eller följa den längs dragvägen bort till slusstrappan. Hos Göta kanalbolaget kan du läsa mer om{" "}
              <a href="https://www.gotakanal.se/sv/se-gora/sevardheter/slussar-broar/carl-johans-slusstrappa" className="text-primary hover:underline font-medium">Carl Johans slusstrappa och hur den fungerar</a>.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              För en kort kvällspromenad räcker sträckan från tältet till gästhamnen. Där ser du vattnet från den övre sidan av slusstrappan. Vill du också se den från sjön fortsätter du ner till Roxen och tar samma väg tillbaka. Lägg den längre turen på morgonen om du vill slippa gå uppför backen med trötta barn på kvällen.
            </p>

            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Aktiviteter vid kanalen</h2>
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {[
                { icon: Waves, title: "SUP & paddling", text: "Kontakta oss före besöket för aktuell information om SUP-uthyrning." },
                { icon: Footprints, title: "Vandring", text: "Stjärnorpsravinen och kanalpromenaden bjuder på varierande terräng och vacker natur." },
                { icon: Ship, title: "Båttrafik", text: "Följ båtarna genom de sju slussarna – ett fascinerande skådespel varje dag under sommaren." },
                { icon: Waves, title: "Bad i Roxen", text: "Sjön Roxen ligger alldeles intill med badplatser och klart vatten för ett uppfriskande dopp." },
              ].map((a) => (
                <div key={a.title} className="bg-sand rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-2">
                    <a.icon className="text-primary" size={20} />
                    <h3 className="font-serif font-bold text-foreground">{a.title}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">{a.text}</p>
                </div>
              ))}
            </div>

            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Varför glamping vid kanalen?</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Glamping kombinerar det bästa av camping och hotellkomfort. Du sover nära naturen men med riktiga sängar, värme och el. Vid Bergs Slussar får du dessutom en unik plats som inte går att replikera – kanalen, slussarna och den historiska miljön skapar en atmosfär som inget hotell kan matcha. Tälten är ombonade med dubbelsängar, minikylskåp och allt sänglinne inkluderat. Servicehuset med dusch och toalett ligger bara 150 meter bort.
            </p>

            <p className="text-muted-foreground leading-relaxed mb-8">
              Bergs Slussar ligger centralt i Östergötland, bara 15 minuter från Linköping. Vill du veta mer om vad regionen erbjuder? Läs om{" "}
              <Link to="/glamping-ostergotland" className="text-primary hover:underline font-medium">glamping i Östergötland</Link>.
            </p>

            <h2 className="font-serif text-2xl font-bold mb-4">En kväll längs dragvägen</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">Kommer du på cykel kan den sista etappen få sluta vid tältet. Lämna väskorna och gå ner mot Roxen medan det fortfarande är ljust. På vägen tillbaka passar det att stanna vid gästhamnen och se om ett kök är öppet för kvällen. Fråga om öppettider innan ni bestämmer er, särskilt om ni reser före eller efter sommarens högsäsong. <Link to="/blogg/bergs-slussar-guide" className="underline">Besöksguiden till Bergs slussar</Link> visar var slusstrappan börjar och vilka vägar som passar om ni vill promenera en kortare sträcka.</p>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="inline-block">
              <Link to="/boka" className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-8 py-4 rounded-full text-lg font-semibold shadow-lg">
                Boka glamping vid Bergs Slussar
                <ArrowRight size={20} />
              </Link>
            </motion.div>
          </motion.div>
        </article>
      </main>
      <Footer />
    </LanguageProvider>
  );
};

export default GlampingGotaKanal;
