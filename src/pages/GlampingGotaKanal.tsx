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
      <main id="main-content" tabIndex={-1} className="canal-reading pt-24">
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
          "description": "Vid Bergs slussar ligger Carl Johans slusstrappa med sju sammankopplade slussar mellan gästhamnen och Roxen.",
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
              Glamping vid Göta kanal – från tältet till slusstrappan
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Från uteplatsen vid tältet har du två håll att välja på. Gå mot gästhamnen för att se Carl Johans slusstrappa och sjön Roxen, eller följ dragvägen västerut mot Ljungsbro. Här är våra förslag för en eftermiddag, en kväll och en morgon vid kanalen.
            </p>

            <LandingPhotos />
            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Eftermiddag vid slusstrappan i Berg</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Göta kanal går mellan Sjötorp vid Vänern och Mem vid Östersjön. Från tälten vid Oscars sluss kan du följa kanalen österut till gästhamnen i Berg. Där börjar <a className="underline" href="https://www.gotakanal.se/sv/se-gora/sevardheter/slussar-broar/carl-johans-slusstrappa">Carl Johans slusstrappa</a>. De sju sammankopplade slussarna tar båtarna 18,8 meter mellan gästhamnen och sjön Roxen.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Vill du följa en slussning är gångvägen längs trappan en bra utgångspunkt. Börjar du vid gästhamnen går du
              nedför mot sjön. På tillbakavägen blir det uppför, så du kan vända redan efter en eller två slussar om du vill
              ta en kortare promenad. Vill du fortsätta hela vägen ner till Roxen, räkna med samma backe på vägen hem till tältet.
              När båtarna passerar beror på säsong och trafik. Inför din promenad kan du läsa om
              båtsäsongen hos <a href="https://www.gotakanal.se" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">gotakanal.se</a>.
            </p>

            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Aktiviteter vid kanalen</h2>
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {[
                { icon: Waves, title: "SUP & paddling", text: "Kontakta oss före besöket för aktuell information om SUP-uthyrning." },
                { icon: Footprints, title: "Vandring", text: "Stjärnorpsravinen och kanalpromenaden bjuder på varierande terräng och vacker natur." },
                { icon: Ship, title: "Båttrafik", text: "Se båtarna ta sig genom slusstrappan när det är trafik på kanalen." },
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

            <h2 className="font-serif text-2xl font-bold mb-4">En kväll längs dragvägen</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">Kommer du på cykel kan den sista etappen få sluta vid tältet. Lämna väskorna och gå ner mot Roxen medan det fortfarande är ljust. På vägen tillbaka passar det att stanna vid gästhamnen och se om ett kök är öppet för kvällen. Fråga om öppettider innan ni bestämmer er, särskilt om ni reser före eller efter sommarens högsäsong. <Link to="/blogg/bergs-slussar-guide" className="underline">Besöksguiden till Bergs slussar</Link> visar var slusstrappan börjar och vilka vägar som passar om ni vill promenera en kortare sträcka.</p>

            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Morgonkaffe på tältets uteplats</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Lägg frukosten i minikylen när du kommer. På morgonen finns kaffe och te i tältet och du kan
              äta på din egen uteplats. Vill du duscha före avfärd finns handdukar i tältet
              och en gemensam dusch i servicehuset ungefär 150 meter bort.
              Före utcheckningen kl. 11 hinner du ta en kort promenad tillbaka till Oscars sluss.
              Här kan du <Link to="/boende-gota-kanal" className="underline">jämföra boende vid Göta kanal och se pris för hela familjen</Link>.
            </p>

            <p className="text-muted-foreground leading-relaxed mb-8">
              Bergs Slussar ligger centralt i Östergötland, bara 15 minuter från Linköping. Vill du veta mer om vad regionen erbjuder? Läs om <Link to="/glamping-ostergotland" className="text-primary hover:underline font-medium">glamping i Östergötland</Link>.
            </p>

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
