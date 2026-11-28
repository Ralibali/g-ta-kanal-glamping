import { Link } from "react-router-dom";
import { Mountain, Waves, TreePine, MapPin } from "lucide-react";
import SeoLanding from "@/components/SeoLanding";
import heroImage from "@/assets/glamping-sunset.webp";

const HIGHLIGHTS = [
  { icon: Waves, title: "Sjön Roxen", text: "Bad, fiske och fågelliv alldeles intill Berg." },
  { icon: TreePine, title: "Stjärnorpsravinen", text: "Vandring och slottsruin en kort bilresa bort." },
  { icon: Mountain, title: "Ombergs ekopark", text: "Bokskog och utsikt över Vättern – cirka 45 minuter västerut." },
];

const DISTANCES = [
  { city: "Linköping", time: "cirka 15 min med bil" },
  { city: "Motala", time: "cirka 30 min med bil" },
  { city: "Mjölby", time: "cirka 30 min med bil" },
  { city: "Norrköping", time: "cirka 45 min med bil" },
];

const GlampingOstergotland = () => (
  <SeoLanding
    title="Glamping i Östergötland – Bergs slussar och Göta kanal"
    description="Upptäck glamping i Östergötland vid Bergs slussar och Göta kanal."
    canonical="https://goglampingsweden.se/glamping-ostergotland"
    breadcrumbLabel="Glamping i Östergötland"
    h1="Glamping i Östergötland – vid Bergs slussar och Göta kanal"
    image={{ src: heroImage, alt: "Solnedgång över ängarna vid Roxen nära Bergs slussar i Östergötland" }}
    intro={
      <p>
        Östergötland är en av Sveriges mest mångsidiga regioner för naturturism – Göta kanal, sjön Roxen, Ombergs ekopark och historiska kloster och slott. Mitt i allt detta ligger Bergs Slussar Glamping: tre ombonade tält vid slusstrappan i Berg, en bekväm bas för att upptäcka regionen.
      </p>
    }
    sections={[
      {
        h2: "Östergötland som resmål",
        body: (
          <>
            <p>
              Göta kanal slingrar sig genom landskapet med båtliv, slussar och cykelled längs dragvägarna. Roxen, en av Östergötlands största sjöar, lockar med badplatser, fiske och fågelskådning. Ombergs ekopark vid Vättern är ett av Sveriges mest spektakulära naturområden.
            </p>
            <p>
              Regionen är också rik på historia: Vreta klosters ruin ligger nära Berg, och Linköpings domkyrka, Gamla Linköping och Flygvapenmuseum når du på en kvart med bil.
            </p>
            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title} className="bg-sand rounded-xl p-5 text-center">
                  <item.icon className="text-primary mx-auto mb-3" size={28} aria-hidden="true" />
                  <h3 className="font-serif font-bold text-foreground mb-1 text-sm">{item.title}</h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </>
        ),
      },
      {
        h2: "Därför passar glamping för att uppleva regionen",
        body: (
          <p>
            Glamping ger dig naturkänslan från campingen men komforten från ett hotell. Tälten vid Bergs slussar har dubbelsängar, värme, minikylskåp och el. Sänglinne, handdukar och städning ingår alltid och frukost kan läggas till – så att du kan lägga tiden på solnedgången över kanalen, en morgonpromenad eller ett dopp i Roxen.
          </p>
        ),
      },
      {
        h2: "Avstånd från städer i regionen",
        body: (
          <>
            <ul className="bg-sand rounded-2xl p-6 space-y-3">
              {DISTANCES.map((distance) => (
                <li key={distance.city} className="flex items-center gap-3">
                  <MapPin className="text-primary shrink-0" size={16} aria-hidden="true" />
                  <span className="text-foreground font-medium">{distance.city}</span>
                  <span className="text-muted-foreground text-sm ml-auto">{distance.time}</span>
                </li>
              ))}
            </ul>
            <p>
              Kommer du från Linköping? Läs om{" "}
              <Link to="/glamping-linkoping" className="text-primary hover:underline font-medium">
                glamping nära Linköping
              </Link>
              .
            </p>
          </>
        ),
      },
    ]}
    faqs={[
      { q: "Var i Östergötland ligger glampingen?", a: "Vid Bergs slussar i Vreta Kloster, där Göta kanal möter sjön Roxen – cirka 15 minuter norr om Linköping." },
      { q: "Vilken säsong har ni öppet?", a: "Glampingen har säsong från maj till september. Juni och slutet av augusti är lugnare, juli mest efterfrågad." },
      { q: "Passar glampingen barnfamiljer?", a: "Ja. Tält 1 och 2 har plats för upp till fyra gäster med dubbelsäng och bäddsoffa, och barn upp till 12 år har rabatterat pris." },
      { q: "Vad finns att göra i närheten?", a: "Slusstrappan i Berg, SUP på kanalen, cykelleden längs Göta kanal, bad i Roxen, Vreta klosterruin och Stjärnorpsravinen." },
    ]}
    cta={{
      heading: "Upptäck Östergötland från ett glampingtält",
      text: "Bäddat, varmt och nära både kanalen och Linköping. Se lediga datum och pris för din vistelse.",
      button: "Se lediga datum",
    }}
  />
);

export default GlampingOstergotland;
