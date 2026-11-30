import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, KeyRound, ShieldCheck, ArrowLeft, MapPin, AlertCircle, MessageSquare, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type TentId = "sjobris" | "naturkarnan" | "lugnetsyta";
type Lang = "sv" | "en" | "de";

interface CheckInProps {
  initialLang?: Lang;
}

interface Booking {
  tentId: TentId;
  lang: Lang;
}

const VALID_TENT_IDS: TentId[] = ["sjobris", "naturkarnan", "lugnetsyta"];

// ─── Översättningar ──────────────────────────────────────────
const T: Record<Lang, Record<string, string>> = {
  sv: {
    backToHome: "Tillbaka till startsidan",
    digitalCheckin: "Digital incheckning",
    welcome: "Välkommen!",
    enterBooking: "Ange ditt bokningsnummer eller namn för att checka in.",
    bookingPlaceholder: "Bokningsnummer eller namn",
    enterBookingError: "Ange ditt bokningsnummer eller namn.",
    bookingNotFound: "Bokningen hittades inte. Kontrollera och försök igen.",
    notFoundTitle: "Vi hittade ingen bokning",
    notFoundHelp: "Dubbelkolla stavning och siffror. Hittar systemet fortfarande inte din bokning – mejla oss på info@auroramedia.se för hjälp.",
    smsNow: "Mejla oss nu",
    callNow: "Mejla info@auroramedia.se",
    continue: "Fortsätt",
    problemSms: "Problem?",
    smsContact: "Mejla oss",
    termsTitle: "Villkor för vistelsen",
    termsSubtitle: "Läs och godkänn villkoren för att checka in.",
    back: "Tillbaka",
    showLockCode: "Slutför incheckningen",
    checkinComplete: "Incheckning klar!",
    yourTent: "Ditt tält",
    lockCodeLabel: "Din kod till låset:",
    goodToKnow: "Bra att veta",
    checkinFrom: "Incheckning från kl. 15:00",
    checkoutBy: "Utcheckning senast kl. 11:00",
    washDishes: "Diska i servicehuset (~150 m bort) och lämna köksytan ren",
    wasteSorting: "Allt skräp slängs i den svarta papperskorgen vid ingången. Pant lämnas i den vänstra soptunnan och allt annat avfall i den högra.",
    lateCheckoutTitle: "♡ Vill du checka ut lite senare? Du kan förlänga till kl. 12:00 för 399 kr. Swisha och meddela oss – så är det fixat.",
    swish: "Swisha",
    notifyUs: "Meddela oss",
    notWorking: "Fungerar något inte?",
    contactChristoffer: "Mejla oss",
    contactHost: "Frågor eller akuta ärenden under vistelsen? Kontakta värden:",
    goHome: "Gå till startsidan →",
  },
  de: {
    backToHome: "Zurück zur Startseite",
    digitalCheckin: "Digitaler Check-in",
    welcome: "Willkommen!",
    enterBooking: "Geben Sie Ihre Buchungsnummer oder Ihren Namen ein, um einzuchecken.",
    bookingPlaceholder: "Buchungsnummer oder Name",
    enterBookingError: "Bitte geben Sie Ihre Buchungsnummer oder Ihren Namen ein.",
    bookingNotFound: "Buchung nicht gefunden. Bitte überprüfen und erneut versuchen.",
    notFoundTitle: "Wir konnten Ihre Buchung nicht finden",
    notFoundHelp: "Überprüfen Sie Schreibweise und Zahlen. Wenn das System Ihre Buchung weiterhin nicht findet – schreiben Sie uns an info@auroramedia.se.",
    smsNow: "Jetzt E-Mail senden",
    callNow: "E-Mail senden",
    continue: "Weiter",
    problemSms: "Probleme?",
    smsContact: "E-Mail senden",
    termsTitle: "Bedingungen für den Aufenthalt",
    termsSubtitle: "Bitte lesen und bestätigen Sie die Bedingungen für den Check-in.",
    back: "Zurück",
    showLockCode: "Check-in abschließen",
    checkinComplete: "Check-in abgeschlossen!",
    yourTent: "Ihr Zelt",
    lockCodeLabel: "Ihr Code für das Schloss:",
    goodToKnow: "Gut zu wissen",
    checkinFrom: "Check-in ab 15:00 Uhr",
    checkoutBy: "Check-out bis spätestens 11:00 Uhr",
    washDishes: "Geschirr im Servicehaus (~150 m entfernt) spülen und die Küchenfläche sauber hinterlassen",
    wasteSorting: "Sämtlicher Abfall kommt in den schwarzen Papierkorb am Eingang. Pfandflaschen in die linke Tonne und alle anderen Abfälle in die rechte.",
    lateCheckoutTitle: "♡ Möchten Sie etwas später auschecken? Sie können bis 12:00 Uhr verlängern für 399 SEK. Zahlen Sie per Swish und geben Sie uns Bescheid – dann ist alles erledigt.",
    swish: "Swish",
    notifyUs: "Uns benachrichtigen",
    notWorking: "Funktioniert etwas nicht?",
    contactChristoffer: "E-Mail an info@auroramedia.se",
    contactHost: "Fragen oder dringende Anliegen während Ihres Aufenthalts? Kontaktieren Sie den Gastgeber:",
    goHome: "Zur Startseite →",
  },
  en: {
    backToHome: "Back to homepage",
    digitalCheckin: "Digital check-in",
    welcome: "Welcome!",
    enterBooking: "Enter your booking number or name to check in.",
    bookingPlaceholder: "Booking number or name",
    enterBookingError: "Enter your booking number or name.",
    bookingNotFound: "Booking not found. Please check and try again.",
    notFoundTitle: "We couldn't find your booking",
    notFoundHelp: "Double-check the spelling and numbers. If the system still can't find your booking – email info@auroramedia.se for help.",
    smsNow: "Email us now",
    callNow: "Email us",
    continue: "Continue",
    problemSms: "Problem?",
    smsContact: "Email us",
    termsTitle: "Terms of stay",
    termsSubtitle: "Read and accept the terms to check in.",
    back: "Back",
    showLockCode: "Complete check-in",
    checkinComplete: "Check-in complete!",
    yourTent: "Your tent",
    lockCodeLabel: "Your code for the lock:",
    goodToKnow: "Good to know",
    checkinFrom: "Check-in from 3:00 PM",
    checkoutBy: "Check-out by 11:00 AM",
    washDishes: "Wash dishes in the service house (~150 m away) and leave the kitchen area clean",
    wasteSorting: "All rubbish goes in the black paper bin at the entrance. Deposit bottles go in the left bin and all other waste in the right one.",
    lateCheckoutTitle: "♡ Would you like to check out a bit later? You can extend until 12:00 PM for 399 SEK. Swish and let us know – and it's sorted.",
    swish: "Swish",
    notifyUs: "Notify us",
    notWorking: "Something not working?",
    contactChristoffer: "Email us",
    contactHost: "Questions or urgent matters during your stay? Contact the host:",
    goHome: "Go to homepage →",
  },
};


// ─── Villkor ─────────────────────────────────────────────────
const TERMS: Record<Lang, string[]> = {
  sv: [
    "Jag förstår att incheckning sker från kl. 15:00 och utcheckning senast kl. 11:00.",
    "Jag lämnar tältet i rimligt skick – städning ingår, men personliga tillhörigheter, skräp och matrester tas med vid utcheckning.",
    "Jag diskar mina egna kärl och bestick i servicehuset, lämnar köksytan ren och ställer tillbaka det jag diskat på samma plats där det stod.",
    "Allt skräp slängs i den svarta papperskorgen vid ingången. Pant lämnas i den vänstra soptunnan och allt annat avfall i den högra.",
    "Grillkol och andra gemensamma tillhörigheter ställs tillbaka i gemensamhetsskåpet efter användning.",
    "Jag anmäler skador eller fel på tält och utrustning direkt till värden, så att det kan åtgärdas innan nästa gäst anländer.",
    "Jag följer gällande eldningsförbud och grillar endast på anvisad plats.",
    "Jag har läst och godkänner bokningsvillkoren, inklusive att en avgift om 2 000 kr kan debiteras det kort som användes vid bokningen om tältet lämnas i ett skick som utgör sanitär olägenhet eller om utrustning skadats genom oaktsamhet. Avgift debiteras alltid först efter dialog med gästen.",
  ],
  de: [
    "Ich verstehe, dass der Check-in ab 15:00 Uhr und der Check-out spätestens um 11:00 Uhr erfolgt.",
    "Ich hinterlasse das Zelt in einem angemessenen Zustand – die Reinigung ist inbegriffen, persönliche Gegenstände, Müll und Essensreste nehme ich beim Check-out mit.",
    "Ich spüle mein eigenes Geschirr und Besteck im Servicehaus, hinterlasse die Küchenfläche sauber und stelle das gespülte Geschirr wieder an denselben Platz zurück.",
    "Sämtlicher Abfall kommt in den schwarzen Papierkorb am Eingang. Pfandflaschen kommen in die linke Tonne, aller andere Abfall in die rechte.",
    "Grillkohle und andere gemeinsame Ausstattung wird nach Gebrauch in den Gemeinschaftsschrank zurückgestellt.",
    "Ich melde Schäden oder Mängel an Zelt und Ausstattung direkt beim Gastgeber, damit sie vor der Ankunft des nächsten Gastes behoben werden können.",
    "Ich befolge geltende Feuerverbote und grille nur an der ausgewiesenen Stelle.",
    "Ich habe die Buchungsbedingungen gelesen und akzeptiere sie, einschließlich, dass eine Gebühr von 2 000 SEK der bei der Buchung verwendeten Karte belastet werden kann, wenn das Zelt in einem Zustand hinterlassen wird, der eine sanitäre Belästigung darstellt, oder wenn Ausstattung durch Fahrlässigkeit beschädigt wurde. Eine Gebühr wird immer erst nach einem Gespräch mit dem Gast erhoben.",
  ],
  en: [
    "I understand that check-in is from 3:00 PM and check-out is by 11:00 AM at the latest.",
    "I will leave the tent in reasonable condition – cleaning is included, but personal belongings, trash and food scraps will be taken with me at check-out.",
    "I will wash my own dishes and cutlery in the service house, leave the kitchen area clean and put what I have washed back in the same place where it was.",
    "All rubbish goes in the black paper bin at the entrance. Deposit bottles go in the left bin and all other waste in the right one.",
    "Charcoal and other shared items are returned to the communal cabinet after use.",
    "I will report any damage or faults with the tent and equipment directly to the host, so it can be repaired before the next guest arrives.",
    "I follow current fire bans and only barbecue at the designated spot.",
    "I have read and accept the booking terms, including that a fee of 2 000 SEK may be charged to the card used for the booking if the tent is left in a condition constituting a sanitary nuisance or if equipment has been damaged through negligence. A fee is always charged only after dialogue with the guest.",
  ],
};

type Step = "booking" | "terms" | "code";

const CheckIn = ({ initialLang = "sv" }: CheckInProps = {}) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("booking");
  const [bookingNumber, setBookingNumber] = useState("");
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [tentId, setTentId] = useState<TentId | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [tentIds, setTentIds] = useState<TentId[]>([]);
  const [lang, setLang] = useState<Lang>(initialLang);
  const [termsAccepted, setTermsAccepted] = useState<boolean[]>([]);

  const t = T[lang];
  const currentTerms = TERMS[lang];

  const [lookupLoading, setLookupLoading] = useState(false);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotFound(false);
    const raw = bookingNumber.trim();
    if (!raw) {
      setError(t.enterBookingError);
      return;
    }
    const trimmedUpper = raw.toUpperCase();

    let matchedBooking: Booking | null = null;
    let resolvedBookingNumber = trimmedUpper;

    // Heuristik: innehåller bokstav + mellanslag => troligen namn
    const hasLetters = /[A-Za-zÀ-ÿ]/.test(raw);
    const hasDigits = /\d/.test(raw);

    // 2) Slå upp på bokningsnummer först (om det ser ut som ett)
    if (!matchedBooking && !(hasLetters && !hasDigits && /\s/.test(raw))) {
      setLookupLoading(true);
      const { data } = await supabase.rpc("lookup_booking_for_checkin", {
        p_booking_number: trimmedUpper,
      });
      setLookupLoading(false);
      const row = Array.isArray(data) ? data[0] : null;
      if (row && VALID_TENT_IDS.includes(row.tent_id as TentId)) {
        const dbLang: Lang = row.lang === "de" ? "de" : row.lang === "en" ? "en" : "sv";
        // Respektera användarens valda språk om det skiljer sig
        matchedBooking = { tentId: row.tent_id as TentId, lang: lang !== "sv" ? lang : dbLang };
      }
    }

    // 3) Slå upp på namn om vi inte hittade något och inputet innehåller bokstäver
    if (!matchedBooking && hasLetters && raw.length >= 3) {
      setLookupLoading(true);
      const { data } = await supabase.rpc("lookup_booking_for_checkin_by_name", {
        p_name: raw,
      });
      setLookupLoading(false);
      const row = Array.isArray(data) ? data[0] : null;
      if (row && VALID_TENT_IDS.includes(row.tent_id as TentId)) {
        const dbLang: Lang = row.lang === "de" ? "de" : row.lang === "en" ? "en" : "sv";
        matchedBooking = { tentId: row.tent_id as TentId, lang: lang !== "sv" ? lang : dbLang };
        resolvedBookingNumber = row.booking_number ?? trimmedUpper;
      }
    }

    if (!matchedBooking) {
      setError(t.bookingNotFound);
      setNotFound(true);
      return;
    }
    setNotFound(false);
    setBookingNumber(resolvedBookingNumber);
    setTentId(matchedBooking.tentId);

    // Hämta alla tält kopplade till bokningen (för flertältsbokningar)
    let allTents: TentId[] = [matchedBooking.tentId];
    try {
      const { data: tentsData } = await supabase.rpc("list_tents_for_booking", {
        p_booking_number: resolvedBookingNumber,
      });
      if (Array.isArray(tentsData) && tentsData.length > 0) {
        const ids = tentsData
          .map((r: { tent_id: string }) => r.tent_id as TentId)
          .filter((id): id is TentId => VALID_TENT_IDS.includes(id));
        if (ids.length > 0) {
          allTents = ids.includes(matchedBooking.tentId)
            ? ids
            : [matchedBooking.tentId, ...ids];
        }
      }
    } catch (err) {
      console.error("Failed to fetch all tents for booking", err);
    }
    setTentIds(allTents);
    setLang(matchedBooking.lang);
    setTermsAccepted(TERMS[matchedBooking.lang].map(() => false));
    setError("");
    setStep("terms");
  };

  const allTermsAccepted = termsAccepted.every(Boolean);

  const handleTermsSubmit = async () => {
    if (allTermsAccepted && tentId && !submitting) {
      setSubmitting(true);
      setError("");
      // Save all tent check-ins before directing the guest to the welcome page.
      const bn = bookingNumber.trim().toUpperCase();
      const tents = tentIds.length > 0 ? tentIds : [tentId];
      try {
        const { error: saveError } = await supabase.from("check_ins").insert(
          tents.map(tid => ({
            booking_number: bn, tent_id: tid, lang,
            user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
          }))
        );
        if (saveError) throw saveError;
        setStep("code");
      } catch {
        setError(lang === "sv" ? "Incheckningen kunde inte sparas. Försök igen eller kontakta värden." : lang === "de" ? "Der Check-in konnte nicht gespeichert werden. Bitte erneut versuchen." : "We could not save your check-in. Please try again or contact the host.");
        setSubmitting(false);
        return;
      }
      // Skicka ett välkomst-SMS (edge-funktionen slår upp bokningen själv)
      try {
        supabase.functions.invoke("send-checkin-welcome", {
          body: { booking_number: bn },
        });
      } catch (err) {
        console.error("Failed to send check-in welcome SMS", err);
      }
      // Personal booking details stay out of the URL.
      const path = lang === "en" ? "/en/checked-in" : lang === "de" ? "/de/eingecheckt" : "/incheckad";
      navigate(path, { state: { tents, lang }, replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Language switcher */}
        <div className="flex justify-end mb-4">
          <div className="inline-flex rounded-full bg-primary-foreground/10 p-1 text-xs font-medium">
            {(["sv", "en", "de"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-3 py-1.5 rounded-full uppercase tracking-wider transition-colors ${
                  lang === l
                    ? "bg-accent text-accent-foreground"
                    : "text-primary-foreground/60 hover:text-primary-foreground"
                }`}
                aria-pressed={lang === l}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-10">
          <a href="/" className="inline-flex items-center gap-2 text-primary-foreground/50 hover:text-primary-foreground/80 text-sm mb-6 transition-colors">
            <ArrowLeft size={14} />
            {t.backToHome}
          </a>
          <p className="font-serif text-2xl font-bold text-primary-foreground">
            Bergs Slussar
          </p>
          <p className="text-[10px] font-sans font-medium tracking-[0.35em] uppercase text-primary-foreground/50 mt-1">
            {t.digitalCheckin}
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {(["booking", "terms", "code"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  step === s
                    ? "bg-accent text-accent-foreground scale-110"
                    : (["booking", "terms", "code"].indexOf(step) > i)
                    ? "bg-accent/30 text-primary-foreground"
                    : "bg-primary-foreground/10 text-primary-foreground/40"
                }`}
              >
                {["booking", "terms", "code"].indexOf(step) > i ? (
                  <CheckCircle size={16} />
                ) : (
                  i + 1
                )}
              </div>
              {i < 2 && (
                <div
                  className={`w-10 h-0.5 rounded-full transition-colors ${
                    ["booking", "terms", "code"].indexOf(step) > i
                      ? "bg-accent/50"
                      : "bg-primary-foreground/10"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Booking number */}
        {step === "booking" && (
          <div className="bg-card rounded-3xl p-8 shadow-2xl animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <KeyRound className="text-primary" size={24} />
            </div>
            <h1 className="font-serif text-2xl font-bold text-foreground text-center mb-2">
              {t.welcome}
            </h1>
            <p className="text-muted-foreground text-center text-sm mb-8">
              {t.enterBooking}
            </p>
            <form onSubmit={handleBookingSubmit}>
              <input
                type="text"
                value={bookingNumber}
                onChange={(e) => {
                  setBookingNumber(e.target.value);
                  setError("");
                  setNotFound(false);
                }}
                placeholder={t.bookingPlaceholder}
                className={`w-full bg-muted border rounded-xl px-5 py-4 text-foreground text-center text-base placeholder:text-muted-foreground/50 placeholder:text-sm focus:outline-none focus:ring-2 transition-all ${
                  notFound
                    ? "border-destructive ring-2 ring-destructive/30 focus:ring-destructive/50"
                    : "border-border focus:ring-accent/50"
                }`}
                autoFocus
                maxLength={80}
              />
              {notFound ? (
                <div className="mt-4 rounded-2xl border-2 border-destructive/30 bg-destructive/5 p-4 animate-fade-in">
                  <div className="flex items-start gap-3 mb-3">
                    <AlertCircle className="text-destructive shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="font-semibold text-foreground text-sm">{t.notFoundTitle}</p>
                      <p className="text-muted-foreground text-xs mt-1 leading-relaxed">{t.notFoundHelp}</p>
                    </div>
                  </div>
                  <a
                    href="mailto:info@auroramedia.se"
                    className="flex items-center justify-center gap-2 w-full bg-accent text-accent-foreground py-3 rounded-xl font-semibold text-sm hover:scale-[1.02] transition-transform shadow-md"
                  >
                    <MessageSquare size={16} />
                    {t.smsNow}
                  </a>
                </div>
              ) : error ? (
                <p className="text-destructive text-sm mt-3 text-center">{error}</p>
              ) : null}
              <button
                type="submit"
                disabled={lookupLoading}
                className="w-full mt-6 bg-accent text-accent-foreground py-4 rounded-xl font-semibold hover:scale-[1.02] transition-transform shadow-md disabled:opacity-60 disabled:hover:scale-100"
              >
                {lookupLoading ? "..." : t.continue}
              </button>
            </form>
            <p className="text-muted-foreground text-xs text-center mt-5">
              {t.problemSms}{" "}<a href="mailto:info@auroramedia.se" className="text-accent font-semibold hover:underline">{t.smsContact}</a>
            </p>
          </div>
        )}

        {/* Step 2: Terms */}
        {step === "terms" && (
          <div className="bg-card rounded-3xl p-8 shadow-2xl animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="text-primary" size={24} />
            </div>
            <h2 className="font-serif text-2xl font-bold text-foreground text-center mb-2">
              {t.termsTitle}
            </h2>
            <p className="text-muted-foreground text-center text-sm mb-8">
              {t.termsSubtitle}
            </p>
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <div className="space-y-4 mb-8">
              {currentTerms.map((term, i) => (
                <label
                  key={i}
                  className="flex items-start gap-3 cursor-pointer group"
                >
                  <div className="pt-0.5">
                    <div
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                        termsAccepted[i]
                          ? "bg-accent border-accent"
                          : "border-border group-hover:border-accent/50"
                      }`}
                      onClick={() => {
                        const updated = [...termsAccepted];
                        updated[i] = !updated[i];
                        setTermsAccepted(updated);
                      }}
                    >
                      {termsAccepted[i] && (
                        <CheckCircle size={14} className="text-accent-foreground" />
                      )}
                    </div>
                  </div>
                  <span
                    className="text-sm text-foreground leading-relaxed"
                    onClick={() => {
                      const updated = [...termsAccepted];
                      updated[i] = !updated[i];
                      setTermsAccepted(updated);
                    }}
                  >
                    {term}
                  </span>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep("booking")}
                className="px-5 py-4 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-colors"
              >
                {t.back}
              </button>
              <button
                onClick={handleTermsSubmit}
                disabled={!allTermsAccepted || submitting}
                className={`flex-1 py-4 rounded-xl font-semibold transition-all shadow-md ${
                  allTermsAccepted
                    ? "bg-accent text-accent-foreground hover:scale-[1.02]"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                {t.showLockCode}
              </button>
            </div>
          </div>
        )}

        {step === "code" && <p role="status" className="text-center text-white">{t.checkinComplete}</p>}
      </div>
    </div>
  );
};

export default CheckIn;
