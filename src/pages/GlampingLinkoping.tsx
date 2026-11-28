import { Link } from "react-router-dom";
import { Check, MapPin, Car, Clock } from "lucide-react";
import SeoLanding from "@/components/SeoLanding";
import { BUSINESS, fullAddress } from "@/config/business";
import heroImage from "@/assets/glamping-exterior-deck.webp";

const INCLUDED = [
  "Bäddade sängar med sänglinne & handdukar",
  "El för laddning och utrustning",
  "Värme, minikylskåp och fläkt",
  "Kaffe, te & en flaska vatten",
  "Städning vid utcheckning",
  "Servicehus med dusch & toalett",
];

const GlampingLinkoping = () => (
  <SeoLanding
    title="Glamping nära Linköping – ombonade tält 15 min från stan"
    description="Glamping 15 minuter från Linköping vid Bergs slussar och Göta kanal."
    canonical="https://goglampingsweden.se/glamping-linkoping"
    breadcrumbLabel="Glamping nära Linköping"
    h1="Glamping nära Linköping – 15 minuter till Bergs slussar"
    image={{ src: heroImage, alt: "Glampingtält med trädäck vid Bergs slussar, 15 minuter från Linköping" }}
    intro={
      <p>
        Letar du efter en annorlunda övernattning nära Linköping? Bergs Slussar Glamping har ombonade tält med allt du behöver – bara 15 minuters bilresa från centrala Linköping. Här sover du vid Göta kanal, mitt i en av Östergötlands vackraste miljöer.
      </p>
    }
    sections={[
      {
        h2: "Varför välja glamping vid Bergs slussar?",
        body: (
          <p>
            Bergs slussar är en av Göta kanals mest besökta platser, med kanalens största slusstrappa. Här kombinerar du historia, natur och bekvämt boende. Till skillnad från vanlig camping har tälten riktiga dubbelsängar, värme, minikylskåp och el – och sänglinne, handdukar och städning ingår i priset.
          </p>
        ),
      },
      {
        h2: "Så tar du dig hit från Linköping",
        body: (
          <>
            <p>
              Från Linköpings centrum kör du norrut mot Ljungsbro och Berg – resan tar cirka 15 minuter. Du kan också ta Östgötatrafikens bussar mot Berg eller Ljungsbro. Enklast parkerar du på den allmänna parkeringen vid Berg (liten avgift); en gratis pendlarparkering finns vid infarten till Berg.
            </p>
            <ul className="bg-sand rounded-2xl p-6 space-y-3">
              <li className="flex items-center gap-3">
                <MapPin className="text-primary shrink-0" size={18} aria-hidden="true" />
                <span className="text-foreground">{fullAddress()}</span>
              </li>
              <li className="flex items-center gap-3">
                <Car className="text-primary shrink-0" size={18} aria-hidden="true" />
                <span className="text-foreground">Cirka 15 min med bil från Linköping</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="text-primary shrink-0" size={18} aria-hidden="true" />
                <span className="text-foreground">
                  Incheckning från {BUSINESS.checkIn}, utcheckning senast {BUSINESS.checkOut}
                </span>
              </li>
            </ul>
          </>
        ),
      },
      {
        h2: "Det här ingår i priset",
        body: (
          <>
            <ul className="grid sm:grid-cols-2 gap-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="text-primary shrink-0 mt-0.5" size={18} aria-hidden="true" />
                  <span className="text-foreground text-sm">{item}</span>
                </li>
              ))}
            </ul>
            <p>
              Frukost från Boställets Vedugnsbageri kan läggas till som tillval. Vill du utforska mer av regionen? Läs om{" "}
              <Link to="/glamping-gota-kanal" className="text-primary hover:underline font-medium">
                glamping vid Göta kanal
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        h2: "Weekend nära Linköping",
        body: (
          <p>
            Många gäster från Linköping väljer två nätter: en kväll vid kanalen, en dag med cykel, SUP eller bad i Roxen och en lugn morgon på trädäcket. Planerar ni en parhelg? Läs om en{" "}
            <Link to="/romantisk-weekend-ostergotland" className="text-primary hover:underline font-medium">
              romantisk weekend i Östergötland
            </Link>{" "}
            – eller ge bort en natt med ett{" "}
            <Link to="/presentkort" className="text-primary hover:underline font-medium">
              presentkort
            </Link>
            .
          </p>
        ),
      },
    ]}
    faqs={[
      { q: "Hur långt är det från Linköping till glampingen?", a: "Cirka 15 minuter med bil från centrala Linköping. Bussar från Östgötatrafiken går mot Berg och Ljungsbro." },
      { q: "Finns det parkering?", a: "Ja, den allmänna parkeringen vid Berg (liten avgift) ligger en kort promenad från tälten. Gratis pendlarparkering finns vid infarten till Berg." },
      { q: "Kan man glampa en vardag?", a: "Ja, du bokar valfria nätter under säsongen maj–september i mån av plats. Vardagar är ofta lugnare än helger." },
      { q: "Vad kostar glamping nära Linköping?", a: "Priset beror på datum, tält och antal gäster och visas direkt när du väljer datum i bokningen. Sänglinne, städning, värme och el ingår alltid." },
    ]}
    cta={{
      heading: "En weekend vid kanalen – 15 minuter från Linköping",
      text: "Välj datum och se pris direkt. Kostnadsfri avbokning upp till 5 dagar före ankomst.",
      button: "Se lediga datum",
    }}
  />
);

export default GlampingLinkoping;
