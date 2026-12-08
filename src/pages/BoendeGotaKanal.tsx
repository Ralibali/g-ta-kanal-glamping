import { Link } from "react-router-dom";
import SeoLanding from "@/components/SeoLanding";

const BoendeGotaKanal = () => {
  return (
    <SeoLanding
      title="Boende vid Göta kanal – glamping i Vreta Kloster"
      description="Boende vid Göta kanal i Östergötland. Glampingtält vid Bergs Slussar med bäddade sängar, värme och el. Bo nära kanalen, Roxen och Linköping."
      canonical="https://goglampingsweden.se/boende-gota-kanal"
      breadcrumbLabel="Boende vid Göta kanal"
      h1="Boende vid Göta kanal – glamping vid Bergs Slussar"
      intro={
        <>
          <p>
            Våra tre tält står på ängen vid Oscars sluss i Berg. Kommer du med bil
            lämnar du den på besöksparkeringen och går sista biten med packningen.
            Från tältet kan du följa dragvägen mot gästhamnen och fortsätta ner till Roxen.
          </p>
          <p>
            Sjöbrisretreatet och Naturkärnan har dubbelsäng och en mindre bäddsoffa
            och rymmer upp till fyra gäster vardera. Lugnets yta rymmer två.
            Alla tre har bäddade sängar, el, värme och minikyl. Dusch och toalett
            finns i servicehuset ungefär 150 meter från tälten.
          </p>
        </>
      }
      sections={[
        {
          h2: "Kanalens lugn alldeles utanför tältet",
          body: (
            <>
              <p>
                Göta kanal är inte bara en transportväg utan ett levande
                kulturarv. Vid Bergs Slussar trängs båtar i högsäsong och
                cyklister rullar förbi på kanalvägen. Men på morgnarna och
                kvällarna är det stilla på ett sätt som är svårt att
                beskriva. När du har ditt boende vid kanalen får du den
                tystnaden som en del av vistelsen.
              </p>
              <p>
                Du kan sitta utanför tältet med kaffe i hand och se solen
                spegla sig i vattnet, eller följa dragvägen till fots eller
                cykel utan att behöva sätta dig i bilen.
              </p>
            </>
          ),
        },
        {
          h2: "Glamping vid Göta kanal med komfort som ett hotell",
          body: (
            <>
              <p>
                Många som söker boende vid Göta kanal jämför camping,
                stuguthyrning och hotell. Vår glamping ligger någonstans
                mittemellan. Du sover under tältduk men i en riktig säng,
                har värme och el, kan ladda telefonen och dricka iskall
                dryck ur minikylskåpet. Servicehuset med dusch och toalett
                ligger på området.
              </p>
              <p>
                Egen frukost kan förvaras i minikylen. Är du nyfiken på alla
                detaljer kring just glamping-konceptet hittar du dem på vår
                sida om{" "}
                <Link
                  to="/glamping-gota-kanal"
                  className="text-primary hover:underline font-medium"
                >
                  glamping vid Göta kanal
                </Link>
                .
              </p>
            </>
          ),
        },
        {
          h2: "Bo nära Göta kanal – och samtidigt nära Linköping",
          body: (
            <>
              <p>
                En av de stora fördelarna med vårt boende är läget. Du har
                kanalen utanför tältet men ändå bara femton minuter med bil
                till Linköping. Det gör det enkelt att kombinera kanalens
                lugn med utflykter till stadens restauranger, museer och
                shopping. Du kan också ta dig till Norrköping, Motala och
                Vadstena under en dagsutflykt.
              </p>
              <p>
                Mer info om vägen hit hittar du under{" "}
                <Link
                  to="/glamping-linkoping"
                  className="text-primary hover:underline font-medium"
                >
                  glamping nära Linköping
                </Link>
                .
              </p>
            </>
          ),
        },
        {
          h2: "Boende i Östergötland med naturen runt knuten",
          body: (
            <>
              <p>
                Östergötland är en av Sveriges mest mångsidiga regioner
                naturmässigt. Från Bergs Slussar når du Roxen på några
                minuter, Stjärnorpsravinen ligger inom promenadavstånd och
                Ombergs ekopark vid Vättern är en perfekt dagsutflykt. Det
                gör vårt boende till en bra utgångspunkt om du vill se mer
                än bara kanalen.
              </p>
              <p>
                Läs gärna mer om regionen som helhet på{" "}
                <Link
                  to="/glamping-ostergotland"
                  className="text-primary hover:underline font-medium"
                >
                  glamping i Östergötland
                </Link>
                .
              </p>
            </>
          ),
        },
      ]}
      faqs={[
        {
          q: "Hur nära Göta kanal ligger tälten?",
          a: "Tälten står vid Oscars sluss. Den stora slusstrappan, Carl Johans slussar, ligger på andra sidan gästhamnen mot Roxen.",
        },
        {
          q: "Var kan jag se båtar slussa?",
          a: "Gå längs kanalen till gästhamnen och följ gångvägen utmed Carl Johans slusstrappa. När en båt passerar kan du se den från gångvägen.",
        },
        {
          q: "Finns det möjlighet att cykla längs kanalen?",
          a: "Absolut. Dragvägarna längs kanalen är populära cykelleder och du når dem direkt från området. Cykel kan hyras i närheten.",
        },
        {
          q: "Vad ingår i priset?",
          a: "Bäddade sängar med sänglinne, handdukar, el, värme, minikylskåp, fläkt, kaffe, te och städning vid utcheckning. Tillgång till dusch och toalett i servicehuset på området ingår också.",
        },
        {
          q: "Hur tidigt på året har ni öppet?",
          a: "Öppningsdatum kan variera mellan säsongerna. Välj dina datum och antal gäster i kalendern för att se vilka tält som går att boka.",
        },
      ]}
      cta={{
        heading: "Boka boende vid Göta kanal",
        text: "Glamping vid en av kanalens vackraste platser – med allt du behöver för en avkopplande vistelse.",
        button: "Boka glamping",
      }}
    />
  );
};

export default BoendeGotaKanal;
