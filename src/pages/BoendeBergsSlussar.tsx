import { Link } from "react-router-dom";
import SeoLanding from "@/components/SeoLanding";
import { mapUrl, rate, siteOrigin } from "@/data/lodging";

export default function BoendeBergsSlussar() {
  return <SeoLanding title="Boende vid Bergs Slussar – tält, pris och frukost"
    description="Sov vid Oscars sluss i ett av tre glampingtält. Jämför bäddar, se pris per natt och hitta frukost, dusch och parkering vid Bergs slussar."
    canonical={siteOrigin + "/boende-bergs-slussar"} breadcrumbLabel="Boende vid Bergs Slussar" h1="Boende vid Bergs Slussar"
    intro={<p>Vid Oscars sluss kan du stanna över natten i ett färdigbäddat tält, några minuters promenad från den stora slusstrappan. Här hittar du vad som ingår, vad som kostar extra och hur det ser ut sista biten fram till tältet.</p>}
    sections={[
      {h2:"Finns det hotell vid Bergs Slussar?",body:<><p>Vid slussarna kan du boka rum på Bergs Slussars vandrarhem eller bo i våra glampingtält med riktiga sängar, värme och el. Vill du ha ett traditionellt hotellrum med eget badrum finns hotell i Linköping, cirka 15 minuter bort med bil. Hos oss går du ungefär 150 meter till dusch och toalett i det gemensamma servicehuset.</p><p>Tälten står vid Oscars sluss på västra sidan av gästhamnen. Du kan alltså följa båtarna längs kanalen till fots efter incheckning. Vandrarhemmet och glampingen har olika värdar och egna bokningar.</p></>},
      {h2:"Vad ingår och hur många bäddar finns det?",body:<p>Sjöbrisretreatet och Naturkärnan har dubbelsäng och en mindre bäddsoffa för två, med plats för upp till fyra gäster i varje tält. Lugnets yta tar högst två gäster. Sängarna är bäddade när du kommer. Handdukar, el, värme, fläkt, minikylskåp, kaffe, te och slutstädning ingår. På uteplatsen finns plats att sitta ner med morgonkaffet innan du går till slussarna.</p>},
      {h2:"Pris per natt",body:<p>En natt kostar från {rate()} kr för en vuxen. Datum, tält och antal gäster påverkar slutpriset. Välj hela sällskapet i <Link to="/boka">bokningen för att se totalpris och tillgänglighet</Link>. För en natt tidigt eller sent på säsongen finns särskilda råd om <Link to="/glamping-i-maj">glamping i maj</Link> och <Link to="/hostglamping">höstglamping i september</Link>.</p>},
      {h2:"Frukost vid kanalen",body:<p>Frukosten är ett tillval. När Boställets Vedugnsbageri erbjuder frukost för dina datum kan du lägga till den i bokningen. I bekräftelsen ser du vad du har beställt. Du kan också ta med egen frukost och använda minikylen. Om ni tänker äta middag ute, kolla öppettiden för just den kvällen när ni väljer matställe.</p>},
      {h2:"Parkering och promenaden fram",body:<p>Använd besöksparkeringen vid Bergs slussar och följ skyltningen på plats för avgift och parkeringstid. Sista biten till tälten går till fots. <a href={mapUrl}>Kartan visar läget vid Oscars sluss</a>. Kommer ni med buss, cykel eller mycket packning finns mer hjälp i <Link to="/glamping-linkoping">vägbeskrivningen från Linköping</Link>. I <Link to="/blogg/bergs-slussar-guide">guiden till slussområdet</Link> finns promenader, café och tips om var det är lätt att följa en båt.</p>},
    ]}
    faqs={[{q:"När kan vi checka in och ut?",a:"Incheckning börjar klockan 15 och ordinarie utcheckning är senast klockan 11. Om ni behöver andra tider, kontakta värden före ankomst."},{q:"Kan vi boka för bara en natt?",a:"Sök på ankomst- och avresedatum i direktbokningen. Där visas vilka tält som är tillgängliga för just den natten."}]}
    cta={{heading:"Boka en natt vid Bergs slussar",text:"Välj datum och antal gäster för att se lediga tält, tillval och hela priset.",button:"Se lediga tält"}} />;
}
