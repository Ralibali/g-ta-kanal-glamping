import ContractWithdrawal from '@/components/ContractWithdrawal';
import { Link } from "react-router-dom";
import SeoLanding from "@/components/SeoLanding";
import { giftCard, nightFor } from "@/data/giftCard";
import { contactDetails, operator, siteOrigin } from "@/data/lodging";
import { money, season, stayDate } from "@/data/season";
import { trackEvent } from "@/lib/analytics";

const guests = { 1: "en vuxen", 2: "två vuxna", 3: "tre vuxna" } as const;

const startCheckout = () =>
  trackEvent("Add-on Checkout Started", { product_category: "giftcard", source: "giftcard_page", language: "sv" });

function BuyLink({ url, children }: { url: string; children: string }) {
  return (
    <a
      href={url}
      onClick={startCheckout}
      className="mt-4 inline-flex min-h-11 items-center bg-primary px-5 py-3 font-semibold !text-primary-foreground !no-underline hover:!underline"
    >
      {children}
    </a>
  );
}

export default function Presentkort() {
  const { custom, amounts, validMonths, deliveryHours } = giftCard;
  return (
    <SeoLanding
      title="Presentkort på glamping vid Göta kanal"
      description={`Ge bort en natt i tält vid Bergs slussar. Välj 1 000, 2 000 eller 3 000 kr eller ett eget belopp. Vi mejlar presentkortet inom ${deliveryHours} timmar.`}
      canonical={siteOrigin + "/presentkort"}
      breadcrumbLabel="Presentkort"
      h1="Presentkort på glamping vid Göta kanal"
      intro={
        <>
        <p>
          Ge bort en natt i ett bäddat tält vid Bergs slussar. Du betalar med kort och vi mejlar presentkortet
          inom {deliveryHours} timmar, till dig eller direkt till den som ska få det.
        </p>
        <p>Du har 14 dagars ångerrätt. Öppna formuläret här eller via länken i sidfoten.</p>
        <ContractWithdrawal />
        </>
      }
      sections={[
        {
          h2: "Välj belopp",
          body: (
            <>
              <ul className="grid gap-4 sm:grid-cols-2">
                {amounts.map(({ amount, adults, url }) => (
                  <li key={amount} className="rounded-2xl border border-border p-5">
                    <h3 className="font-serif text-2xl font-bold text-foreground">{money(amount)}</h3>
                    <p>Räcker till en natt för {guests[adults]}, som kostar {money(nightFor(adults))}.</p>
                    <BuyLink url={url}>{`Köp för ${money(amount)}`}</BuyLink>
                  </li>
                ))}
                <li className="rounded-2xl border border-border p-5">
                  <h3 className="font-serif text-2xl font-bold text-foreground">Eget belopp</h3>
                  <p>Från {money(custom.min)} till {money(custom.max)}. Du skriver beloppet i kassan.</p>
                  <BuyLink url={custom.url}>Välj eget belopp</BuyLink>
                </li>
              </ul>
              <p>
                Du betalar hos Stripe. Där skriver du mottagarens namn och en hälsning. Fyller du i mottagarens
                e-post skickar vi kortet dit. Annars kommer det till dig.
              </p>
            </>
          ),
        },
        {
          h2: "Så går det till",
          body: (
            <ol className="list-decimal space-y-3 pl-6">
              <li>Du köper kortet och skriver en hälsning.</li>
              <li>Vi mejlar presentkortet med en kod inom {deliveryHours} timmar.</li>
              <li>
                Mottagaren väljer en ledig natt och mejlar koden till{" "}
                <a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a>. Vi bokar tältet och drar av
                beloppet.
              </li>
            </ol>
          ),
        },
        {
          h2: "När kan mottagaren åka?",
          body: (
            <p>
              Kortet gäller i {validMonths} månader från köpet. Säsongen börjar den {stayDate(season.firstNight)} och
              slutar den {stayDate(season.lastNight)}. Ett kort som du köper i vinter gäller alltså hela säsongen. Vi
              har bara tre tält, så be mottagaren välja datum tidigt.
            </p>
          ),
        },
        {
          h2: "Det här ingår i en natt",
          body: (
            <>
              <p>
                Bäddade sängar med sänglinne, handdukar, värme, el, minikyl, kaffe, te och slutstädning ingår. Dusch
                och toalett finns i ett gemensamt servicehus omkring 150 meter från tälten. Vi serverar inte frukost
                2027, men mottagaren kan ta med egen och ställa den i minikylen.
              </p>
              <p>
                Två av tälten rymmer fyra gäster och ett rymmer två.{" "}
                <Link to="/boende-bergs-slussar">Jämför tälten</Link> om du vill se vilket som passar.
              </p>
            </>
          ),
        },
        {
          h2: "Vill du ge bort ett bestämt datum?",
          body: (
            <p>
              Boka natten i <Link to="/boka">kalendern</Link> i stället för att köpa ett kort. Skriv sedan ut
              bokningsbekräftelsen och lägg den i paketet.
            </p>
          ),
        },
      ]}
      faqs={[
        {
          q: "Gäller kortet för annat än själva natten?",
          a: "Ja. Det gäller för boende och tillval, till exempel tidig incheckning och sen utcheckning.",
        },
        {
          q: "Vad händer om natten kostar mer än kortet?",
          a: "Mottagaren betalar mellanskillnaden när vi bokar tältet.",
        },
        {
          q: "Kan jag skriva ut presentkortet?",
          a: "Ja. Vi skickar det med e-post, så du kan skriva ut det eller skicka mejlet vidare.",
        },
        {
          q: "Kan jag ångra köpet?",
          a: `Ja. Du har 14 dagars ångerrätt när du köper presentkortet på nätet. Använd ”Ångra avtal här” överst på sidan eller mejla ${contactDetails.email}.`,
        },
        {
          q: "Vem säljer presentkortet?",
          a: `${operator.name}, organisationsnummer ${operator.registration}. Bolaget driver Bergs Slussar Glamping.`,
        },
      ]}
      cta={{
        heading: "Vill du bo här själv?",
        text: "Välj datum och se vilka tält som är lediga.",
        button: "Se lediga nätter",
      }}
    />
  );
}
