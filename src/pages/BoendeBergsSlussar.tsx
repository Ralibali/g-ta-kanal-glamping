import { nightlyPrices } from "@/data/season";
import { Link } from "react-router-dom";
import TentComparison from "@/components/TentComparison";
import SeoLanding from "@/components/SeoLanding";
import { mapUrl, siteOrigin } from "@/data/lodging";

export default function BoendeBergsSlussar() {
  return <SeoLanding title="Boende vid Bergs Slussar – tält, pris och utrustning"
    description="Sov vid Oscars sluss i ett av tre glampingtält. Jämför bäddar, se pris per natt och hitta dusch och parkering vid Bergs slussar."
    canonical={siteOrigin + "/boende-bergs-slussar"} breadcrumbLabel="Boende vid Bergs Slussar" h1="Boende vid Bergs Slussar"
    intro={<p>Våra tre glampingtält står vid Oscars sluss, en kort promenad från slusstrappan. {nightlyPrices()} Sängen är bäddad när du kommer. <Link to="/boka" className="text-primary underline underline-offset-4">Se lediga tält och totalpris</Link>. Söker du hotell, vandrarhem eller ställplats finns de också här nedanför.</p>}
    sections={[
      {h2:"Vilket tält passar ert sällskap?",body:<><TentComparison lang="sv" /><p>Är ni tre eller fyra kan ni välja Sjöbrisretreatet eller Naturkärnan. För två som vill dela en dubbelsäng passar alla tre tälten. Sängarna är bäddade när du kommer. Handdukar, el, värme, fläkt, minikylskåp, kaffe, te och slutstädning ingår. På uteplatsen finns plats att sitta ner med morgonkaffet innan du går till slussarna.</p></>},
      {h2:"Pris per natt",body:<p>Priser för säsongen 2027. {nightlyPrices()} Barn och tillval tillkommer. Räkneexempel för en familj finns på sidan om <Link to="/boende-gota-kanal">boende vid Göta kanal</Link>. Välj hela sällskapet i <Link to="/boka">bokningen för att se totalpris och tillgänglighet</Link>. För en natt tidigt eller sent på säsongen finns särskilda råd om <Link to="/glamping-i-maj">glamping i maj</Link> och <Link to="/hostglamping">höstglamping i september</Link>.</p>},
      {
        h2: "Finns det hotell vid Bergs Slussar?",
        body: <>
          <p>Vill du ha ett traditionellt hotellrum med eget badrum finns hotell i Linköping, cirka 15 minuter bort med bil. Vill du bo här vid kanalen beror valet främst på hur du vill sova.</p>
          <ul className="list-disc space-y-2 pl-5">
            <li><strong>En bäddad säng i tält.</strong> Hos oss ingår sänglinne, handdukar och värme. Dusch och toalett finns i ett gemensamt servicehus ungefär 150 meter från tälten. <Link to="/boka">Se lediga glampingtält</Link>.</li>
            <li><strong>Rum eller stuga.</strong> Bergs Slussars vandrarhem och stugor ligger också vid kanalen. De har egen bokning. <a href="https://visitlinkoping.se/boende/bergs-slussar-vandrarhem-stugor/">Se vandrarhemmet och stugorna hos Visit Linköping</a>.</li>
            <li><strong>Egen husbil eller husvagn.</strong> Vid hamnbassängen finns en ställplats på gräs. Där sover du i ditt eget fordon. <a href="https://www.bergsslussar.com/stallplats/">Se ställplatsens öppettider och villkor hos värden</a>.</li>
          </ul>
        </>,
      },
      {h2:"Ta med egen frukost",body:<p>Vi erbjuder inte frukost under 2027. Du kan ta med egen frukost och använda minikylen. Om ni tänker äta middag ute, kolla öppettiden för just den kvällen när ni väljer matställe.</p>},
      {h2:"Parkering och promenaden fram",body:<p>Använd besöksparkeringen vid Bergs slussar och följ skyltningen på plats för avgift och parkeringstid. Sista biten till tälten går till fots. <a href={mapUrl}>Kartan visar läget vid Oscars sluss</a>. Kommer ni med buss, cykel eller mycket packning finns mer hjälp i <Link to="/glamping-linkoping">vägbeskrivningen från Linköping</Link>. I <Link to="/blogg/bergs-slussar-guide">guiden till slussområdet</Link> finns promenader, café och tips om var det är lätt att följa en båt.</p>},
    ]}
    faqs={[{q:"När kan vi checka in och ut?",a:"Incheckning börjar klockan 15 och ordinarie utcheckning är senast klockan 11. Om ni behöver andra tider, kontakta värden före ankomst."},{q:"Kan vi boka för bara en natt?",a:"Ja, när kalendern visar en ledig natt. Sök på ankomst- och avresedatum i direktbokningen. Där visas vilka tält som är tillgängliga för just den natten."}]}
    cta={{heading:"Boka en natt vid Bergs slussar",text:"Välj datum och antal gäster för att se lediga tält, tillval och hela priset.",button:"Se lediga tält"}} />;
}
