import { Link } from "react-router-dom";
import { Waves, Footprints, Ship, Bike } from "lucide-react";
import SeoLanding from "@/components/SeoLanding";
import heroImage from "@/assets/glamping-entrance-dusk.webp";

const ACTIVITIES = [
  { icon: Waves, title: "SUP & paddling", text: "Hyr SUP-bräda direkt på plats och glid fram på det lugna kanalvattnet." },
  { icon: Ship, title: "Båtlivet i slussarna", text: "Följ båtarna genom slusstrappan – ett skådespel varje dag under sommaren." },
  { icon: Bike, title: "Cykelleden", text: "Göta kanals cykelled går längs dragvägarna förbi Berg – cykeluthyrning finns i närheten." },
  { icon: Footprints, title: "Vandring & bad", text: "Kanalpromenaden, Stjärnorpsravinen och badplatser vid Roxen." },
];

const GlampingGotaKanal = () => (
  <SeoLanding
    title="Glamping vid Göta kanal – sov vid slusstrappan i Berg"
    description="Glampa mitt vid Göta kanal och Bergs slussar. Ombonade tält med värme, el och bäddade sängar."
    canonical="https://goglampingsweden.se/glamping-gota-kanal"
    breadcrumbLabel="Glamping vid Göta kanal"
    h1="Glamping vid Göta kanal – sov alldeles intill slussarna"
    image={{ src: heroImage, alt: "Entrén till Bergs Slussar Glamping med tre tält i skymningen vid Göta kanal" }}
    intro={
      <p>
        Tänk dig att somna i en bäddad säng under tältduken och vakna några minuters promenad från en av Göta kanals mest ikoniska platser. Bergs Slussar Glamping har tre ombonade tält högt vid Oskars sluss i Berg – med värme, el, minikylskåp och allt sänglinne inkluderat.
      </p>
    }
    sections={[
      {
        h2: "Göta kanal och slusstrappan i Berg",
        body: (
          <>
            <p>
              Göta kanal, ofta kallad Sveriges blå band, invigdes 1832 efter drygt 20 års byggtid och sträcker sig cirka 190 kilometer genom landet. Vid Berg ligger kanalens största slusstrappa: Carl Johans slussar, sju slussar i följd som lyfter båtarna 18,8 meter. Varje sommar lockar platsen tusentals besökare som vill se båtarna passera.
            </p>
            <p>
              Att bo här innebär att du har kanalens puls runt hörnet. Under dagen passerar segelbåtar, turistbåtar och kanoter genom slussarna, och på kvällen sjunker solen över Roxen. Läs mer om kanalen på{" "}
              <a href="https://www.gotakanal.se" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">
                gotakanal.se
              </a>
              .
            </p>
          </>
        ),
      },
      {
        h2: "Aktiviteter vid kanalen",
        body: (
          <div className="grid sm:grid-cols-2 gap-4 not-prose">
            {ACTIVITIES.map((activity) => (
              <div key={activity.title} className="bg-sand rounded-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <activity.icon className="text-primary" size={20} aria-hidden="true" />
                  <h3 className="font-serif font-bold text-foreground">{activity.title}</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{activity.text}</p>
              </div>
            ))}
          </div>
        ),
      },
      {
        h2: "Varför glamping vid kanalen?",
        body: (
          <>
            <p>
              Glamping kombinerar det bästa av camping och hotellkomfort. Du sover nära naturen men i riktiga sängar, med värme och el. Tälten har dubbelsängar, minikylskåp och fläkt, och sänglinne, handdukar och städning ingår alltid. Frukost från Boställets Vedugnsbageri kan läggas till, och servicehuset med dusch och toalett ligger cirka 150 meter bort.
            </p>
            <p>
              Bergs slussar ligger centralt i Östergötland, 15 minuter från Linköping. Vill du veta mer om regionen? Läs om{" "}
              <Link to="/glamping-ostergotland" className="text-primary hover:underline font-medium">
                glamping i Östergötland
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        h2: "Nytt 2027: besökscentrum vid Bergs slussar",
        body: (
          <p>
            Göta kanalbolag bygger ett besökscentrum med utställning, restaurang och café vid Bergs slussar, som planeras öppna sommaren 2027. Fram till dess pågår byggarbeten i närheten och utsikten kan tillfälligt begränsas av en arbetsväg – själva arbetet stör inte vistelsen.
          </p>
        ),
      },
    ]}
    faqs={[
      { q: "Hur nära Göta kanal bor man?", a: "Tälten står högt vid Oskars sluss i Berg, en kort promenad från slusstrappan och kanalens gångstråk." },
      { q: "Vad ingår i en glampingnatt vid Göta kanal?", a: "Bäddade sängar med sänglinne och handdukar, värme, el, minikylskåp, fläkt, kaffe, te och städning. Frukost och sen utcheckning finns som tillval." },
      { q: "När passerar båtarna slussarna?", a: "Under kanalsäsongen på sommaren passerar båtar genom slussarna i Berg dagligen. Aktuella tider och säsong finns hos Göta kanalbolag." },
      { q: "Passar glampingen för cyklister på Göta kanal?", a: "Ja, Berg ligger vid Göta kanals cykelled. Kontakta oss före ankomst om du behöver förvara cykeln." },
    ]}
    cta={{
      heading: "Sov vid Göta kanal",
      text: "Tre tält vid slusstrappan i Berg. Välj datum och se pris direkt – kostnadsfri avbokning upp till 5 dagar före ankomst.",
      button: "Se lediga datum",
    }}
  />
);

export default GlampingGotaKanal;
