import { useState } from "react";
import { Gift, Mail, CalendarHeart, CreditCard, MessageCircle, Check, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import StarRow from "@/components/StarRow";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { BUSINESS, GIFT_CARD, formatSek, ratingLabel } from "@/config/business";
import { trackEvent } from "@/lib/analytics";
import heroImage from "@/assets/glamping-night-lights.webp";
import deckImage from "@/assets/glamping-exterior-deck.webp";

type Choice = number | "custom";

const STEPS = [
  { icon: Gift, title: "Välj belopp", text: "Välj ett av beloppen eller skriv ett eget." },
  { icon: Mail, title: "Få presentkortet via e-post", text: "Ett personligt presentkort med kod, klart att skriva ut eller skicka vidare." },
  { icon: CalendarHeart, title: "Mottagaren väljer datum", text: `Presentkortet gäller för boende och tillval under säsongen (${BUSINESS.seasonMonths.sv}).` },
];

const INCLUDED = [
  "Bäddade sängar, sänglinne och handdukar",
  "Värme, el och minikylskåp i tältet",
  "Kaffe, te och städning",
  "Frukost och sen utcheckning som tillval",
];

const FAQS = [
  { q: "Hur länge gäller presentkortet?", a: `Presentkortet gäller i ${GIFT_CARD.validityMonths} månader från köpdatum och kan användas för boende och tillval under glampingsäsongen (${BUSINESS.seasonMonths.sv}).` },
  { q: "Hur löser mottagaren in presentkortet?", a: "Mottagaren kontaktar oss via chatten eller e-post och anger presentkortskoden, så bokar vi in önskat datum i mån av plats. Beloppet dras av från vistelsens pris." },
  { q: "Hur snabbt får jag presentkortet?", a: "Presentkortet skickas digitalt via e-post, normalt inom 24 timmar. Därför fungerar det även som sista-minuten-present." },
  { q: "Kan presentkortet användas till frukost och andra tillval?", a: "Ja, beloppet kan användas för både boende och tillval som frukost, tidig incheckning och sen utcheckning." },
  { q: "Kan presentkortet skickas direkt till mottagaren?", a: "Ja. Fyll i mottagarens e-post i kassan, så skickar vi presentkortet direkt dit. Lämnar du fältet tomt kommer det till dig, så att du kan skriva ut det eller ge bort det själv." },
  { q: "Kan jag ge bort en natt ett visst datum?", a: "Ja, hör av dig via chatten eller e-post innan du köper, så kontrollerar vi tillgängligheten. Annars väljer mottagaren själv datum senare." },
];

const giftMessage = (amount: number | null) =>
  `Hej! Jag vill köpa ett presentkort${amount ? ` på ${formatSek(amount)} kr` : ""}.\nMottagarens namn: \nSka presentkortet skickas till mig eller direkt till mottagaren? \nEventuell hälsning: `;

const Presentkort = () => {
  const [choice, setChoice] = useState<Choice>(GIFT_CARD.amountsSek[1] ?? GIFT_CARD.amountsSek[0]);
  const [customAmount, setCustomAmount] = useState("");

  const customValue = Number.parseInt(customAmount.replace(/\D/g, ""), 10);
  const amount = choice === "custom" ? (Number.isFinite(customValue) && customValue >= GIFT_CARD.minCustomSek ? customValue : null) : choice;
  const paymentLink = choice === "custom" ? GIFT_CARD.paymentLinks.custom : GIFT_CARD.paymentLinks[String(choice) as "1000" | "2000" | "3000"];
  // Med betallänk väljs eget belopp direkt i Stripe-kassan, så kunden slipper skriva det två gånger.
  const customInCheckout = choice === "custom" && Boolean(paymentLink);
  const mailto = `mailto:${BUSINESS.email}?subject=${encodeURIComponent("Presentkort – Bergs Slussar Glamping")}&body=${encodeURIComponent(giftMessage(amount))}`;

  const orderViaChat = () => {
    trackEvent("Contact Click", { product_category: "giftcard", source: "giftcard_chat", language: "sv" });
    window.dispatchEvent(new CustomEvent("open-chat", { detail: { message: giftMessage(amount) } }));
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })),
  };

  return (
    <LanguageProvider value="sv">
      <Navbar />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

        <section className="relative min-h-[70vh] flex items-end overflow-hidden bg-forest-dark">
          <img src={heroImage} alt="Ombonat glampingtält med ljusslingor på kvällen vid Bergs slussar" width={1080} height={1080} fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />
          <div className="relative z-10 container max-w-4xl pb-14 pt-32">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-white text-sm font-semibold mb-5">
              <Gift size={16} aria-hidden="true" /> Presentkort
            </p>
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-white leading-[1.02] mb-5">
              Ge bort en natt vid Göta kanal
            </h1>
            <p className="text-white/90 text-lg md:text-xl max-w-2xl leading-relaxed mb-6">
              Ett presentkort på glamping vid Bergs slussar – bäddat tält, solnedgång över Roxen och frukost till tältet. En upplevelse i stället för en sak, till jul, födelsedag eller bara för att.
            </p>
            <a href={BUSINESS.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/90 text-sm hover:underline underline-offset-4">
              <StarRow className="w-4 h-4 text-accent" /> {ratingLabel("sv")}
            </a>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-background" id="kop">
          <div className="container max-w-5xl grid lg:grid-cols-5 gap-10 items-start">
            <div className="lg:col-span-3">
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-3">Välj belopp</h2>
              <p className="text-muted-foreground mb-6">Presentkortet gäller för boende och tillval hos {BUSINESS.name}.</p>

              <div role="radiogroup" aria-label="Belopp" className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                {GIFT_CARD.amountsSek.map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={choice === value}
                    onClick={() => setChoice(value)}
                    className={`rounded-2xl border-2 px-4 py-4 text-lg font-semibold transition-colors ${
                      choice === value ? "border-primary bg-primary/5 text-foreground" : "border-border text-foreground hover:border-primary/50"
                    }`}
                  >
                    {formatSek(value)} kr
                  </button>
                ))}
                <button
                  type="button"
                  role="radio"
                  aria-checked={choice === "custom"}
                  onClick={() => setChoice("custom")}
                  className={`rounded-2xl border-2 px-4 py-4 text-base font-semibold transition-colors ${
                    choice === "custom" ? "border-primary bg-primary/5 text-foreground" : "border-border text-foreground hover:border-primary/50"
                  }`}
                >
                  Eget belopp
                </button>
              </div>

              {customInCheckout && (
                <p className="mb-5 text-sm text-muted-foreground">
                  Du skriver in beloppet i nästa steg – från {formatSek(GIFT_CARD.minCustomSek)} till {formatSek(GIFT_CARD.maxCustomSek)} kr.
                </p>
              )}

              {choice === "custom" && !customInCheckout && (
                <label className="block mb-5">
                  <span className="block text-sm font-medium text-foreground mb-1.5">Belopp i kronor (minst {formatSek(GIFT_CARD.minCustomSek)} kr)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customAmount}
                    onChange={(event) => setCustomAmount(event.target.value)}
                    placeholder="t.ex. 1 500"
                    className="w-full max-w-xs rounded-xl border border-input bg-background px-4 py-3 text-lg"
                  />
                </label>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                {paymentLink ? (
                  <a
                    href={paymentLink}
                    rel="noopener"
                    data-track="giftcard_pay"
                    onClick={() => trackEvent("Add-on Checkout Started", { product_category: "giftcard", payment_method: "stripe", source: "giftcard_page", language: "sv" })}
                    className="inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground px-6 md:px-8 py-4 rounded-full text-base md:text-lg font-semibold shadow-lg transition-transform hover:scale-[1.02]"
                  >
                    <CreditCard size={20} aria-hidden="true" /> Köp presentkort{customInCheckout ? " – valfritt belopp" : amount ? ` – ${formatSek(amount)} kr` : ""}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={orderViaChat}
                    disabled={choice === "custom" && !amount}
                    data-track="giftcard_order_chat"
                    className="inline-flex items-center justify-center gap-2 bg-accent text-accent-foreground px-6 md:px-8 py-4 rounded-full text-base md:text-lg font-semibold shadow-lg transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                  >
                    <MessageCircle size={20} aria-hidden="true" /> Beställ presentkort{amount ? ` – ${formatSek(amount)} kr` : ""}
                  </button>
                )}
                <a href={mailto} className="inline-flex items-center justify-center gap-2 border-2 border-border text-foreground px-6 py-4 rounded-full font-semibold hover:border-primary/50 transition-colors">
                  <Mail size={18} aria-hidden="true" /> Beställ via e-post
                </a>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {paymentLink
                  ? "Säker betalning via Stripe. Mottagarens namn och din hälsning fyller du i i kassan – presentkortet kommer via e-post inom 24 timmar."
                  : "Skriv mottagarens namn och en hälsning, så skickar vi betalningsinformation och presentkortet till dig via e-post."}
              </p>
            </div>

            <aside className="lg:col-span-2 rounded-3xl overflow-hidden border border-border/60 bg-card">
              <img src={deckImage} alt="Glampingtält med trädäck vid Göta kanal" width={1080} height={1080} loading="lazy" decoding="async" className="h-48 w-full object-cover" />
              <div className="p-6">
                <h3 className="font-serif text-xl font-bold text-foreground mb-3">Det här väntar mottagaren</h3>
                <ul className="space-y-2.5">
                  {INCLUDED.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-foreground">
                      <Check size={16} className="text-primary mt-0.5 shrink-0" aria-hidden="true" /> {item}
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-muted-foreground mt-4">
                  Giltigt {GIFT_CARD.validityMonths} månader från köpdatum. Säsong {BUSINESS.seasonMonths.sv}.
                </p>
              </div>
            </aside>
          </div>
        </section>

        <section className="py-16 md:py-20 bg-sand">
          <div className="container max-w-5xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-10">Så fungerar det</h2>
            <ol className="grid md:grid-cols-3 gap-6">
              {STEPS.map((step, index) => (
                <li key={step.title} className="bg-card rounded-2xl p-6 border border-border/50">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">{index + 1}</span>
                    <step.icon className="text-accent" size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-foreground mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-background">
          <div className="container max-w-3xl">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-6">Vanliga frågor om presentkort</h2>
            <div className="divide-y divide-border border-y border-border">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-serif text-lg text-foreground [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" size={18} aria-hidden="true" />
                  </summary>
                  <p className="pb-4 text-muted-foreground leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
            <div className="mt-12 rounded-2xl bg-primary p-8 text-center">
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-primary-foreground mb-3">Vill du hellre boka själv?</h2>
              <p className="text-primary-foreground/80 mb-6">Se lediga datum och pris direkt – kostnadsfri avbokning upp till 5 dagar före ankomst.</p>
              <a href="/boka" className="inline-block bg-accent text-accent-foreground px-8 py-3.5 rounded-full font-semibold shadow-lg">
                Se lediga datum
              </a>
            </div>
          </div>
        </section>
      </main>
      <ChatWidget />
      <Footer />
    </LanguageProvider>
  );
};

export default Presentkort;
