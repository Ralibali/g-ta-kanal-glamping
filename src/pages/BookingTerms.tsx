import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PageHead from "@/components/SiteMetaManager";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const BookingTerms = () => {

  return (
    <div className="canal-reading min-h-screen">
      <div className="h-16"><Navbar solid /></div>
      <PageHead title="Bokningsvillkor" description="Villkor för din vistelse vid Bergs slussar. Läs om betalning, avbokning, incheckning, utcheckning och vad som ingår i boendet." />
      <main id="main-content" tabIndex={-1}>
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-16">
        <div className="container max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground/60 hover:text-primary-foreground/90 text-sm mb-6 transition-colors">
            <ArrowLeft size={14} />
            Tillbaka till startsidan
          </Link>
          <h1 className="font-serif text-3xl md:text-4xl font-bold">Bokningsvillkor</h1>
          <p className="text-primary-foreground/70 mt-2">Bergs Slussar Glamping</p>
        </div>
      </div>

      <div className="container max-w-3xl py-12 space-y-10">
        {/* Bokning */}
        <section>
          <h2 className="font-serif text-xl font-bold text-foreground mb-3">Bokning och betalning</h2>
          <ul className="space-y-2 text-muted-foreground text-sm leading-relaxed list-disc list-inside">
            <li>Bokning sker via vår hemsida eller genom vårt bokningssystem.</li>
            <li>Bergs Slussar Glamping drivs av Aurora Media AB, som kan stå på betalningskvittot. Full betalning sker vid bokningstillfället om inte annat anges.</li>
            <li>En bokningsbekräftelse skickas via e-post efter genomförd bokning.</li>
            <li>Alla priser anges i svenska kronor (SEK) inklusive moms.</li>
          </ul>
        </section>

        {/* Avbokning */}
        <section>
          <h2 className="font-serif text-xl font-bold text-foreground mb-3">Avbokningspolicy</h2>
          <ul className="space-y-2 text-muted-foreground text-sm leading-relaxed list-disc list-inside">
            <li><strong className="text-foreground">Mer än 5 dagar före ankomst:</strong> Kostnadsfri avbokning. Fullständig återbetalning.</li>
            <li><strong className="text-foreground">3–5 dagar före ankomst:</strong> 50 % av bokningsbeloppet återbetalas. Resterande behålls då städning och förberedelser redan är bokade och medför kostnader.</li>
            <li><strong className="text-foreground">Mindre än 3 dagar före ankomst:</strong> Ingen återbetalning, av samma skäl.</li>
            <li><strong className="text-foreground">Utebliven ankomst (no-show):</strong> Ingen återbetalning.</li>
            <li><strong className="text-foreground">Sjukdom/olycka:</strong> Kostnadsfri avbokning mot uppvisande av läkarintyg.</li>
            <li><strong className="text-foreground">Avbokningsskydd:</strong> Köp avbokningsskydd för 399 kr vid bokning – då får du full återbetalning oavsett anledning, ända fram till ankomstdagen.</li>
            <li>För att avboka, ange ditt bokningsnummer och ankomstdatum i ett mejl till <a href="mailto:hej@goglampingsweden.se" className="text-accent font-medium hover:underline">hej@goglampingsweden.se</a>.</li>
          </ul>
        </section>

        {/* Incheckning / Utcheckning */}
        <section>
          <h2 className="font-serif text-xl font-bold text-foreground mb-3">Incheckning och utcheckning</h2>
          <ul className="space-y-2 text-muted-foreground text-sm leading-relaxed list-disc list-inside">
            <li><strong className="text-foreground">Incheckning:</strong> Från kl. 15:00 på ankomstdagen.</li>
            <li><strong className="text-foreground">Utcheckning:</strong> Senast kl. 11:00 på avresedagen.</li>
            <li><strong className="text-foreground">Sen utcheckning:</strong> 400 kr när tillvalet erbjuds. Se tiden i bokningen.</li>
            <li><strong className="text-foreground">Tidig incheckning:</strong> 400 kr när tillvalet erbjuds. Se tiden i bokningen.</li>
            <li>Incheckning sker digitalt via länk som skickas med bokningsbekräftelsen.</li>
          </ul>
        </section>

        {/* Ordningsregler */}
        <section>
          <h2 className="font-serif text-xl font-bold text-foreground mb-3">Ordningsregler</h2>
          <ul className="space-y-2 text-muted-foreground text-sm leading-relaxed list-disc list-inside">
            <li>Rökning är inte tillåten i eller i närheten av tälten.</li>
            <li>Håll ljudnivån nere, särskilt kvällstid – visa hänsyn till medgäster och grannar.</li>
            <li>Husdjur kan eventuellt medtagas efter överenskommelse – kontakta oss innan bokning.</li>
            <li>Tältet ska lämnas i rimligt skick. Skräp och matrester tas med vid utcheckning.</li>
            <li>Disk sker i servicehuset (~150 m från tälten). Lämna köksytan ren efter användning.</li>
            <li>Städning ingår i priset, men vi ber er visa omsorg om tält och inventarier.</li>
          </ul>
        </section>

        {/* Vad som ingår */}
        <section>
          <h2 className="font-serif text-xl font-bold text-foreground mb-3">Vad som ingår i priset</h2>
          <ul className="space-y-2 text-muted-foreground text-sm leading-relaxed list-disc list-inside">
            <li>Bäddade sängar med sänglinne och handdukar.</li>
            <li>El, värme och fläkt i tältet.</li>
            <li>Minikylskåp.</li>
            <li>Kaffe, te och en flaska vatten.</li>
            <li>Städning vid utcheckning.</li>
            <li>Tillgång till servicehus med toalett, dusch och skötrum.</li>
            <li>Vi erbjuder inte frukost under 2027.</li>
          </ul>
        </section>

        {/* Ansvar */}
        <section>
          <h2 className="font-serif text-xl font-bold text-foreground mb-3">Ansvar och skador</h2>
          <ul className="space-y-2 text-muted-foreground text-sm leading-relaxed list-disc list-inside">
            <li>Gästen ansvarar för eventuella skador på tält och inventarier under vistelsen.</li>
            <li>Bergs Slussar Glamping ansvarar inte för förlust eller stöld av personliga tillhörigheter.</li>
            <li>Vid force majeure (naturkatastrofer, myndighetsförbud etc.) erbjuds ombokning eller full återbetalning.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-serif text-xl font-bold mb-3">Hitta uppgifterna för just din bokning</h2>
          <p className="text-muted-foreground leading-relaxed">Datum, antal gäster, bokat tält och de tillval du har valt står i bekräftelsen. Läs igenom den när du har bokat. Om ni reser i flera sällskap med olika bokningsnummer, kontrollera uppgifterna för varje bokning så att alla vet vilket tält och vilka tillval som hör till deras bokning.</p>
          <p className="mt-3 text-muted-foreground leading-relaxed">Den personliga informationen inför ankomst skickas separat. Spara meddelandet så att du kan hitta det på resan. För frågor om att ta sig till tältet, parkera eller packa finns guiden <Link to="/blogg/infor-din-vistelse" className="underline">Inför din vistelse</Link>. Behöver du hjälp att hitta en bekräftelse, använd vår <Link to="/kontakt" className="underline">kontaktsida</Link> och ange datumet du planerar att komma.</p>
        </section>

        {/* Kontakt */}
        <section className="bg-muted rounded-2xl p-6">
          <h2 className="font-serif text-lg font-bold text-foreground mb-2">Frågor?</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Kontakta oss på{" "}
            <a href="mailto:hej@goglampingsweden.se" className="text-accent font-medium hover:underline">hej@goglampingsweden.se</a>
            {" "}så hjälper vi dig.
          </p>
        </section>

        <div className="pt-4">
          <Link
            to="/boka"
            className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-xl font-semibold hover:scale-[1.02] transition-transform shadow-md text-sm"
          >
            Boka glamping vid Bergs Slussar
          </Link>
        </div>

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: "Bokningsvillkor – Bergs Slussar Glamping",
              url: "https://goglampingsweden.se/bokningsvillkor",
              breadcrumb: {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Hem", item: "https://goglampingsweden.se/" },
                  { "@type": "ListItem", position: 2, name: "Bokningsvillkor", item: "https://goglampingsweden.se/bokningsvillkor" },
                ],
              },
            }),
          }}
        />
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default BookingTerms;
