import { money, season, stayDate } from "@/data/season";
import { Link } from "react-router-dom";
import SeoLanding from "@/components/SeoLanding";

const BoendeGotaKanal = () => {
  return (
    <SeoLanding
      title="Boende vid Göta kanal för 1–4 gäster | Bergs Slussar Glamping"
      description={`Sov vid Oscars sluss i Berg. En natt för två vuxna kostar från ${money(season.adultRates[1])} under säsongen 2027. Se familjepris, jämför tält och boka direkt.`}
      canonical="https://goglampingsweden.se/boende-gota-kanal"
      breadcrumbLabel="Boende vid Göta kanal"
      h1="Boende vid Göta kanal för två eller hela familjen"
      intro={
        <>
          <p>
            Våra tre glampingtält står på ängen vid Oscars sluss i Berg, nära Linköping. Kommer du med bil
            lämnar du den på besöksparkeringen och går sista biten med packningen.
            Från tältet kan du följa dragvägen mot gästhamnen och fortsätta ner till Roxen.
          </p>
          <p>
            Sjöbrisretreatet och Naturkärnan har dubbelsäng och en mindre bäddsoffa
            och rymmer upp till fyra gäster vardera. Lugnets yta rymmer två.
            Alla tre har bäddade sängar, el, värme och minikyl. Dusch och toalett
            finns i servicehuset ungefär 150 meter från tälten.
          </p>
          <p>
            <Link to="/boka" className="text-primary underline underline-offset-4">
              Se lediga tält och totalpris för dina datum
            </Link>
            {" eller "}
            <Link to="/boende-bergs-slussar#tent-comparison" className="text-primary underline underline-offset-4">
              jämför tältens bäddar och antal gäster
            </Link>.
          </p>
        </>
      }
      sections={[
        {
          h2: "Vad kostar en eller två nätter för en familj?",
          body: (
            <>
              <p>
                Två vuxna och två barn i åldern 4–12 år kan dela Sjöbrisretreatet eller Naturkärnan.
                De vuxna sover i dubbelsängen och barnen delar den mindre bäddsoffan.
                Barnavgiften på {money(season.child)} per barn betalar ni bara en gång per bokning.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>En vardagsnatt för familjen kostar <strong>{money(season.adultRates[1] + 2 * season.child)}</strong>.</li>
                <li>Två vardagsnätter i samma bokning kostar <strong>{money(2 * season.adultRates[1] + 2 * season.child)}</strong> totalt.</li>
                <li>En fredags- eller lördagsnatt kostar <strong>{money(season.weekendRates[1] + 2 * season.child)}</strong>. Eventnätter kostar mer.</li>
              </ul>
              <p>
                Prisexemplen gäller säsongen 2027 och inkluderar moms och slutstädning. Barn under fyra år
                bor gratis och räknas med i antalet gäster. Från 13 år gäller vuxenpris.
                Se <Link to="/boka#priser">hela prislistan med tillval</Link> om ni vill ta med hund
                eller stanna en timme längre på avresedagen.
              </p>
            </>
          ),
        },
        {
          h2: "Vad ingår när du bor i glampingtältet?",
          body: (
            <>
              <p>
                När ni kommer är sängarna bäddade. Handdukar, kaffe och te finns i tältet.
                Ta med det ni vill äta på morgonen och lägg kylvarorna i minikylen. Vi serverar ingen
                frukost under 2027. Dusch, toalett och plats för disk finns i det gemensamma servicehuset.
              </p>
              <p>
                Reser ni på cykel kan ni lämna sovsäck och liggunderlag hemma.
                Ta gärna med ett par lätta skor till promenaden mellan tältet och servicehuset.
                I guiden till <Link to="/glamping-gota-kanal">glamping vid Göta kanal</Link> hittar ni
                kvällspromenaden från tältet till slusstrappan.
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
                Mer info om vägen hit hittar du under <Link
                  to="/glamping-linkoping"
                  className="text-primary hover:underline font-medium"
                >
                  glamping nära Linköping
                </Link>.
              </p>
            </>
          ),
        },
        {
          h2: "Hur väljer vi var längs Göta kanal vi ska bo?",
          body: (
            <p>
              Följ din planerade rutt på kartan innan du bokar. Oscars sluss i Berg passar om du vill
              avsluta cykeldagen här eller göra en dagsutflykt mot Borensberg. Ska du vidare nästa morgon,
              räkna med att ordinarie utcheckning är senast kl. 11. Vill du bo kvar två nätter kan du
              lämna packningen i tältet under dagen. Här finns fler förslag på <Link to="/glamping-ostergotland">utflykter i Östergötland med Berg som bas</Link>.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Hur ser jag totalpriset för vårt sällskap?",
          a: "Välj datum och ange alla gäster på bokningssidan. Då visas vilka tält som är lediga och vad vistelsen kostar. Kontrollera valda tillval och totalpriset innan du slutför bokningen.",
        },
        {
          q: "Vilka tider gäller och erbjuds frukost?",
          a: "Ordinarie incheckning börjar klockan 15 och utcheckning sker senast klockan 11. Vi erbjuder inte frukost under 2027. Ta gärna med egen frukost och förvara den i tältets minikyl.",
        },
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
          a: `Första ankomstdag är den ${stayDate(season.firstNight)}. I kalendern ser du om det finns lediga tält för ditt sällskap.`,
        },
      ]}
      cta={{
        heading: "Boka boende vid Göta kanal",
        text: "Välj datum och antal gäster för att se vilket tält som passar och vad hela vistelsen kostar.",
        button: "Se lediga tält och totalpris",
      }}
    />
  );
};

export default BoendeGotaKanal;
