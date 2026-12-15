import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  MapPin, Mail, Clock, Key, UtensilsCrossed, Trees, Waves,
  Wifi, Flame, Dog, Info, Footprints, CheckCircle2, AlertCircle,
  Coffee, ShoppingBag, Car, Heart, Copy, Star, Instagram, Beer, ArrowRight, Volume2, Droplets
} from "lucide-react";
import { GuestLanguageHead } from "@/components/SiteMetaManager";
import { languageNames, LanguageProvider, t as translate } from "@/i18n/LanguageContext";
import ChatWidget from "@/components/ChatWidget";
import { supabase } from "@/integrations/supabase/client";
import heroImg from "@/assets/glamping-sunset.jpg";
import { GuestAccess } from "@/components/GuestAccess";
import { useSearchParams } from "react-router-dom";

const SWISH = "1230628289";
const LATE_CHECKOUT_URL = `https://app.swish.nu/1/p/sw/?sw=${SWISH}&amt=399&cur=SEK&msg=${encodeURIComponent("Sen utcheckning")}&src=qr`;

const TENT_NAMES: Record<string, [string, number]> = {
  sjobris: ["Sjöbrisretreatet", 1],
  naturkarnan: ["Naturkärnan", 2],
  lugnetsyta: ["Lugnets Yta", 3],
};

interface PersonalData {
  language: UvLang;
  firstName?: string | null;
  tentIds: string[];
  checkoutDate?: string | null;
  checkinDate?: string | null;
  bookingNumber?: string | null;
}

type UvLang = "sv" | "en" | "de";

interface UnderVistelsenProps {
  initialLang?: UvLang;
}

export default function UnderVistelsen({ initialLang = "sv" }: UnderVistelsenProps = {}) {
  const [query] = useSearchParams();
  const guestToken = query.get("t") || query.get("token");
  const [selectedLang, setLang] = useState<UvLang | null>(null);
  const [personal, setPersonal] = useState<PersonalData | null>(null);

  const lang = selectedLang ?? (initialLang === "sv" ? personal?.language : initialLang) ?? initialLang;
  const isSv = lang === "sv";

  // Personalize via ?t=<public_token>
  useEffect(() => {
    let active = true;
    setPersonal(null);
    if (!guestToken) return;
    (async () => {
      try {
        const { data, error } = await supabase.rpc("get_stay_by_token", { p_token: guestToken });
        if (!active || error || !data) return;
        const booking = (data as any).booking;
        if (!booking) return;
        const tentIds: string[] = Array.isArray(booking.tent_ids) && booking.tent_ids.length > 0
          ? booking.tent_ids
          : (booking.tent_id ? [booking.tent_id] : []);
        const bookingLang = String(booking.language || "sv").toLowerCase();
        setPersonal({
          language: bookingLang.startsWith("de") ? "de" : bookingLang.startsWith("sv") ? "sv" : "en",
          firstName: booking.guest_first_name,
          tentIds,
          checkoutDate: booking.checkout_date,
          checkinDate: booking.checkin_date,
          bookingNumber: booking.booking_number,
        });
      } catch (e) {
        console.error("personalize failed", e);
      }
    })();
    return () => { active = false; };
  }, [guestToken]);


  // På desktop: QR-kod som gästen scannar med mobilen — öppnar Swish förifylld
  const isMobile = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  const [lateQr, setLateQr] = useState<string | null>(null);
  useEffect(() => {
    if (isMobile) return;
    let active = true;
    import("qrcode")
      .then(({ toDataURL }) =>
        toDataURL(LATE_CHECKOUT_URL, { width: 220, margin: 1, color: { dark: "#12252b", light: "#ffffff" } })
          .then((url) => { if (active) setLateQr(url); })
          .catch(() => {}),
      )
      .catch(() => {});
    return () => { active = false; };
  }, [isMobile]);

  const handleLateCheckout = () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("t") || params.get("token") || undefined;
      supabase.functions.invoke("record-purchase", {
        body: { kind: "late_checkout", quantity: 1, public_token: token },
      }).catch(() => {});
    } catch {}
    toast.info(translate(lang, "Värden bekräftar sen utcheckning efter betalning.", "The host confirms late check-out after payment.", "Der Gastgeber bestätigt den späten Check-out nach der Zahlung."));
    window.open(LATE_CHECKOUT_URL, "_blank", "noopener,noreferrer");
  };


  const t = isSv ? {
    sub: "Under er vistelse",
    h1: "Hoppas ni har det fint!",
    stayTitle: "Ert boende",
    checkout: "Utcheckning: senast",
    lockCode: "Kod till hänglåset",
    lateTitle: "Sen utcheckning",
    lateLead: "Vill ni stanna lite längre?",
    lateBody: "Sen utcheckning till kl 12:00 går bra i mån av plats. En lugn förmiddag vid kanalen utan stress.",
    lateItem: "Sen utcheckning till 12:00 – 399 kr",
    lateHow: "Tryck på Swisha så öppnas Swish-appen med 399 kr förifyllt. Vi får en notis direkt och bekräftar er sena utcheckning.",
    payCta: "Swisha 399 kr",
    paidToast: "Tack! Sen utcheckning bokad.",
    email: "Mejla hej@goglampingsweden.se",

    truckBadge: "Vårt tips",
    truckTitle: "Bartrucken vid slussarna",
    truckLead: "Vårt hetaste tips",
    truckIntro: "Hinner ni bara med en enda sak under vistelsen, gör det här. Vreta Klosters Bryggeris Bartruck är vår absoluta guldpärla – knappt fem minuters promenad från tältet.",
    truckWaits: "Här väntar:",
    truckP1: "Belgiska våfflor med Skagenröra, chevreröra eller glass",
    truckP2: "Lokal hantverksöl, bland annat ortens egen Bergs Kanalpilsner",
    truckP3: "Handplockade viner, utvalda av sommelier Pierre från vinbaren Glou Glou",
    truckOutro: "Lokala smaker, skön stämning och kanalen alldeles intill. Det här är Berg när det är som allra bäst.",
    truckMap: "Hitta hit",
    truckIg: "Följ på Instagram",
    discountTitle: "10% rabatt på mat",
    discountSub: "Exklusivt för våra glampinggäster",
    discountHow: "Visa det här kortet i bartrucken så får ni 10% rabatt på maten. Giltigt under hela er vistelse.",
    discountGuest: "Gäst",
    discountBooking: "Bokning",
    discountValid: "Giltigt",
    knowTitle: "Bra att veta i tältet",
    serviceCard: "Servicekortet i tältet",
    serviceCardBody: "I tältet ligger ett litet servicekort — det är nyckeln till servicehuset (toalett, dusch och skötrum), ca 150 m bort. Ta det gärna med i fickan när ni går dit. Annars behöver ni inte tänka på det.",
    parking: "Parkering",
    parkingBody: "Ni parkerar enklast på den allmänna parkeringen vid Berg (liten avgift, smidigt och nära). Vill ni hellre parkera gratis finns en mysig pendlarparkering precis vid infarten till Berg — några minuters promenad bort.",
    breakfastInfo: "Frukost & leverans",
    breakfastInfoBody: "Har ni beställt frukost kommer den varm och nybakad från Boställets Vedugnsbageri och står vid portalen runt kl 08:30. Vi skickar ett litet SMS så fort den är på plats — så kan ni hämta den i lugn och ro när det passar.",
    mower: "Gräsklippning dagtid",
    mowerBody: "Vi klipper gräset dagtid mellan kl 10 och 15 så att platsen håller sig fin och välskött åt er. Skulle ljudet störa er precis då — säg bara till, så pausar vi direkt.",
    slippers: "Tofflor är guld värda",
    slippersBody: "Stigen till servicehuset går över gräs och grus. Dessutom är duschen allmän för alla gäster vid kanalen – ett par tofflor eller slip-in-skor gör både nattliga toabesök och duschen mycket trevligare.",
    food: "Mat & matlagning",
    foodBody: "Matlagning är inte tillåten i eller vid tälten (brandsäkerhet). Kylskåp, kaffe och te finns inne i tältet. Prova gärna de nya matvagnarna uppe vid bron (Stjärnorpsvägen). Grillning går bra — i det gråa skåpet finns grillkol, gratis. Vi förespråkar ändå en god hämtmat.",
    dishes: "Diska i servicehuset",
    dishesBody: "Det finns inget kök vid tälten, men det går fint att diska i servicehuset — vid tvättmaskinerna, genom dörren till höger sett framifrån. I det gråa skåpet till vänster hittar ni diskmedel, diskborste och en bärkasse att bära koppar och glas i. Enkelt och nära.",
    consideration: "Visa hänsyn till varandra",
    considerationBody: "Vi delar platsen med flera gäster — håll ljudnivån nere efter kl 22 och respektera varandras lugn. Lämna tältet i fint skick så att nästa gäst får samma fina mottagande som ni fick.",
    wifi: "Wifi & täckning",
    wifiBody: "Inget wifi — platsen är till för att koppla av. 4G/5G fungerar utmärkt.",
    fire: "Eldning, ljus & rökning",
    fireBody: "Öppen eld, marschaller och engångsgrillar är inte tillåtna. Tälten är rökfria – rök gärna utomhus, väl bort från tältduken.",
    pets: "Husdjur",
    petsBody: "Husdjur är tillåtna mot en avgift som anges vid bokningen.",
    beforeLeave: "Innan ni åker hem",
    beforeIntro: "En påminnelse så att vi kan ta emot nästa gäst i samma fina skick:",
    washUp: "Diska det ni använt (koppar, glas, bestick) och ställ tillbaka i tältet.",
    trash: "Kasta sopor i kärlen på området — låt inte mat eller skräp ligga kvar.",
    dontForget: "Glöm inte saker! Kolla under sängen, i kylen och i tältets ytterfack.",
    leaveCard: "Lämna servicekortet kvar i tältet.",
    zip: "Stäng dragkedjorna på tältet ordentligt när ni går.",
    lostItems: "Kvarglömda saker postar vi tyvärr inte – men hör av er så förvarar vi dem tills ni kan hämta.",
    nearbyTitle: "Att göra i närheten",
    locks: "Se båtar slussa på Göta kanal",
    locksBody: "Slussarna trafikeras hela dagen i sommarsäsongen. Det är 15 trappstegsslussar — en av Sveriges finaste vyer.",
    sup: "Hyra uppblåsbar SUP",
    supBody: "Upplev kanalen från vattnet på en uppblåsbar SUP. 100 kr betalas via Swish.",
    rent: "Hyr cykel eller kanot",
    rentBody: "Bergs Slussar Café & Uthyrning ligger 200 m bort. Cykla längs kanalen eller paddla till Roxen.",
    roxen: "Vandra till Roxen",
    roxenBody: "Följ kanalen norrut ca 1,5 km så öppnar Roxen upp sig — perfekt för solnedgång.",
    vreta: "Vreta klosterkyrka",
    vretaBody: "Sveriges äldsta kloster, 1,5 km från tälten. Vackert att besöka, även för en kort tur – och de har ett otroligt mysigt café.",
    linkoping: "Linköping (20 min med bil)",
    linkopingBody: "Domkyrkan, Gamla Linköping, restauranger och shopping. Bra utflyktsmål för en regnig dag.",
    maps: "Öppna området i Google Maps →",
    contactTitle: "Hör av er om något behövs",
    footer: "Tack för att ni valde Go Glamping Sweden",
  } : lang === "en" ? {
    sub: "During your stay",
    h1: "Hope you're enjoying it!",
    stayTitle: "Your stay",
    checkout: "Check-out: by",
    lockCode: "Lock code",
    lateTitle: "Late check-out",
    lateLead: "Want to stay a little longer?",
    lateBody: "Late check-out until 12:00 noon is available subject to availability — enjoy a calm morning by the canal.",
    lateItem: "Late check-out until 12:00 – 399 SEK",
    lateHow: "Tap Swish and the Swish app opens with 399 SEK prefilled. We get a notification instantly and confirm your late check-out.",
    payCta: "Swish 399 SEK",
    paidToast: "Thanks! Late check-out booked.",
    email: "Email hej@goglampingsweden.se",

    truckBadge: "Our tip",
    truckTitle: "The Bar Truck by the locks",
    truckLead: "Our hottest tip",
    truckIntro: "If you only do one thing during your stay, do this. Vreta Kloster Brewery's Bar Truck is our absolute gem – less than five minutes' walk from the tent.",
    truckWaits: "What's on offer:",
    truckP1: "Belgian waffles with Skagen prawn mix, chèvre cream or ice cream",
    truckP2: "Local craft beer, including the village's own Bergs Kanalpilsner",
    truckP3: "Hand-picked wines, selected by sommelier Pierre from wine bar Glou Glou",
    truckOutro: "Local flavours, lovely atmosphere and the canal right next to you. This is Berg at its very best.",
    truckMap: "Find it on the map",
    truckIg: "Follow on Instagram",
    discountTitle: "10% off food",
    discountSub: "Exclusive for our glamping guests",
    discountHow: "Show this card at the bar truck to get 10% off food. Valid throughout your stay.",
    discountGuest: "Guest",
    discountBooking: "Booking",
    discountValid: "Valid",
    knowTitle: "Good to know in the tent",
    serviceCard: "The service card in the tent",
    serviceCardBody: "You'll find a little service card in your tent — it's the key to the service house (toilet, shower and changing room), about 150 m away. Pop it in your pocket when you walk over. Otherwise you don't need to think about it.",
    parking: "Parking",
    parkingBody: "The easiest option is the public parking at Berg — a small fee, but wonderfully close. If you'd rather park for free, there's a lovely commuter lot right at the entrance to Berg, just a few minutes' walk away.",
    breakfastInfo: "Breakfast & delivery",
    breakfastInfoBody: "If you've ordered breakfast, it arrives warm and freshly baked from Boställets Vedugnsbageri and waits for you at the portal around 8:30. We'll send you a little text as soon as it's there — so you can pick it up whenever suits you.",
    mower: "Lawn mowing in the daytime",
    mowerBody: "We mow the lawn during the day, between 10:00 and 15:00, to keep the place looking its best for you. If the sound bothers you right then, just say the word and we'll pause it.",
    slippers: "Slippers are gold",
    slippersBody: "The path to the service house crosses grass and gravel. The shower is also shared with all canal guests — a pair of slippers or slip-on shoes makes night-time trips and the shower much nicer.",
    food: "Food & cooking",
    foodBody: "Cooking is not allowed in or next to the tents (fire safety). Fridge, coffee and tea are inside the tent. Try the new food trucks up by the bridge (Stjärnorpsvägen). Grilling is fine — the grey cabinet has free charcoal. We still recommend good takeout.",
    dishes: "Washing up in the service house",
    dishesBody: "There's no kitchen by the tents, but you're very welcome to wash up in the service house — over by the washing machines, through the door on the right as you face the building. In the grey cabinet on the left you'll find washing-up liquid, a brush and a bag to carry cups and glasses in. Simple and just around the corner.",
    consideration: "Be considerate of each other",
    considerationBody: "We share the space with several guests — keep noise down after 22:00 and respect each other's peace. Leave the tent in great shape so the next guest gets the same lovely welcome you did.",
    wifi: "Wifi & coverage",
    wifiBody: "No wifi — the spot is for unplugging. 4G/5G works great.",
    fire: "Fire, candles & smoking",
    fireBody: "Open fires, torches and disposable BBQs are not permitted. Tents are non-smoking — smoke outside, well away from the canvas.",
    pets: "Pets",
    petsBody: "Pets are allowed for a fee stated at booking.",
    beforeLeave: "Before you leave",
    beforeIntro: "A reminder so we can welcome the next guest in the same great condition:",
    washUp: "Wash up what you've used (cups, glasses, cutlery) and put it back in the tent.",
    trash: "Toss rubbish in the bins on site — don't leave food or trash behind.",
    dontForget: "Don't forget anything! Check under the bed, in the fridge and the outer pocket.",
    leaveCard: "Leave the service card in the tent.",
    zip: "Zip the tent properly when you leave.",
    lostItems: "We can't post forgotten items — but let us know and we'll keep them safe until you can pick them up.",
    nearbyTitle: "Things to do nearby",
    locks: "Watch boats lock through Göta Canal",
    locksBody: "The locks are busy throughout summer days. 15 staircase locks — one of Sweden's loveliest views.",
    sup: "Rent an inflatable SUP",
    supBody: "Experience the canal from the water on an inflatable SUP. 100 SEK paid via Swish.",
    rent: "Rent a bike or canoe",
    rentBody: "Bergs Slussar Café & Rentals is 200 m away. Cycle along the canal or paddle out to Lake Roxen.",
    roxen: "Walk to Lake Roxen",
    roxenBody: "Follow the canal north for ~1.5 km and Lake Roxen opens up — perfect for sunset.",
    vreta: "Vreta Abbey Church",
    vretaBody: "Sweden's oldest abbey, 1.5 km from the tents. Lovely to visit, even briefly – and they have a wonderfully cosy café.",
    linkoping: "Linköping (20 min by car)",
    linkopingBody: "Cathedral, Old Linköping museum, restaurants and shopping. A good rainy-day option.",
    maps: "Open the area in Google Maps →",
    contactTitle: "Reach out if you need anything",
    footer: "Thank you for choosing Go Glamping Sweden",
  } : {
    sub: "Während Ihres Aufenthalts",
    h1: "Wir wünschen Ihnen eine schöne Zeit!",
    stayTitle: "Ihr Aufenthalt",
    checkout: "Check-out bis",
    lockCode: "Code für das Vorhängeschloss",
    lateTitle: "Später Check-out",
    lateLead: "Möchten Sie etwas länger bleiben?",
    lateBody: "Wenn das Zelt verfügbar ist, können Sie bis 12 Uhr bleiben und den Vormittag am Kanal genießen.",
    lateItem: "Später Check-out bis 12 Uhr – 399 SEK",
    lateHow: "Mit einem Tipp auf Swish öffnet sich die App mit dem Betrag von 399 SEK. Wir erhalten eine Nachricht und bestätigen Ihren späten Check-out.",
    payCta: "399 SEK mit Swish bezahlen",
    paidToast: "Vielen Dank! Ihr später Check-out ist gebucht.",
    email: "E-Mail an hej@goglampingsweden.se",
    truckBadge: "Unser Tipp",
    truckTitle: "Der Bartruck an den Schleusen",
    truckLead: "Eine Empfehlung aus der Nachbarschaft",
    truckIntro: "Der Bartruck der Vreta Klosters Bryggeri liegt knapp fünf Gehminuten von Ihrem Zelt entfernt. Hier können Sie direkt am Kanal etwas essen und trinken.",
    truckWaits: "Das erwartet Sie",
    truckP1: "Belgische Waffeln mit Krabbensalat, Ziegenkäsecreme oder Eis",
    truckP2: "Regionales Craftbier, darunter das Bergs Kanalpilsner aus dem Ort",
    truckP3: "Weine, ausgewählt von Sommelier Pierre aus der Weinbar Glou Glou",
    truckOutro: "Genießen Sie die Spezialitäten aus der Region und den Blick auf den Kanal.",
    truckMap: "Auf der Karte anzeigen",
    truckIg: "Auf Instagram folgen",
    discountTitle: "10 % Rabatt auf Speisen",
    discountSub: "Für unsere Glampinggäste",
    discountHow: "Zeigen Sie diese Karte am Bartruck vor. Während Ihres gesamten Aufenthalts erhalten Sie 10 % Rabatt auf Speisen.",
    discountGuest: "Gast",
    discountBooking: "Buchung",
    discountValid: "Gültig",
    knowTitle: "Wissenswertes rund ums Zelt",
    serviceCard: "Ihre Zugangskarte",
    serviceCardBody: "Im Zelt liegt die Karte für das Sanitärgebäude mit Toiletten, Duschen und Wickelraum. Nehmen Sie die Karte für den etwa 150 Meter langen Weg mit.",
    parking: "Parken",
    parkingBody: "Am nächsten liegt der öffentliche, gebührenpflichtige Parkplatz in Berg. Kostenlos parken können Sie auf dem Pendlerparkplatz am Ortseingang, wenige Gehminuten entfernt.",
    breakfastInfo: "Frühstück und Abholung",
    breakfastInfoBody: "Falls Sie Frühstück bestellt haben, steht es gegen 8.30 Uhr frisch aus der Bäckerei Boställets Vedugnsbageri am Eingangsportal bereit. Wir schicken Ihnen eine SMS, sobald Sie es abholen können.",
    mower: "Rasenmähen am Tag",
    mowerBody: "Wir mähen zwischen 10 und 15 Uhr. Falls Sie sich in diesem Moment gestört fühlen, sagen Sie uns Bescheid. Wir machen dann eine Pause.",
    slippers: "Schuhe fürs Sanitärgebäude",
    slippersBody: "Der Weg führt über Gras und Kies, die Duschen werden von den Gästen am Kanal gemeinsam genutzt. Badeschuhe oder leicht anzuziehende Schuhe sind dafür praktisch.",
    food: "Essen und Kochen",
    foodBody: "Aus Brandschutzgründen ist Kochen im oder direkt am Zelt nicht gestattet. Im Zelt finden Sie einen Kühlschrank, Kaffee und Tee. An der Brücke beim Stjärnorpsvägen gibt es Imbisswagen. Grillen ist möglich, kostenlose Holzkohle steht im grauen Schrank bereit.",
    dishes: "Geschirr spülen",
    dishesBody: "Spülen können Sie im Sanitärgebäude bei den Waschmaschinen. Von vorn gesehen nehmen Sie die rechte Tür. Im grauen Schrank links finden Sie Spülmittel, eine Bürste und eine Tasche für Tassen und Gläser.",
    consideration: "Rücksicht auf andere Gäste",
    considerationBody: "Bitte halten Sie es nach 22 Uhr ruhig und hinterlassen Sie das Zelt so, wie Sie es vorgefunden haben.",
    wifi: "WLAN und Mobilfunk",
    wifiBody: "Es gibt kein WLAN. Der Mobilfunkempfang mit 4G und 5G ist gut.",
    fire: "Feuer, Kerzen und Rauchen",
    fireBody: "Offenes Feuer, Fackeln und Einweggrills sind nicht erlaubt. Bitte rauchen Sie nur im Freien und mit Abstand zur Zeltwand.",
    pets: "Haustiere",
    petsBody: "Haustiere sind gegen die bei der Buchung angegebene Gebühr erlaubt.",
    beforeLeave: "Vor Ihrer Abreise",
    beforeIntro: "Bitte denken Sie vor dem Auschecken an Folgendes.",
    washUp: "Spülen Sie benutzte Tassen, Gläser und Besteck und stellen Sie alles zurück ins Zelt.",
    trash: "Entsorgen Sie Abfälle in den Behältern vor Ort. Bitte lassen Sie keine Lebensmittel zurück.",
    dontForget: "Schauen Sie unter dem Bett, im Kühlschrank und in der Außentasche nach Ihren Sachen.",
    leaveCard: "Lassen Sie die Zugangskarte im Zelt.",
    zip: "Schließen Sie beim Verlassen den Reißverschluss des Zelts vollständig.",
    lostItems: "Vergessene Sachen können Sie nach Absprache abholen. Wir bewahren sie für Sie auf. Ein Versand ist leider nicht möglich.",
    nearbyTitle: "Ausflüge in der Nähe",
    locks: "Boote an den Schleusen des Göta-Kanals",
    locksBody: "Im Sommer können Sie hier tagsüber beobachten, wie die Boote die Schleusen passieren.",
    sup: "Ein Stand-up-Paddleboard mieten",
    supBody: "Entdecken Sie den Kanal vom Wasser aus. Die Miete für ein aufblasbares Board kostet 100 SEK, zahlbar mit Swish.",
    rent: "Fahrräder und Kanus ausleihen",
    rentBody: "Bergs Slussar Café & Uthyrning liegt etwa 200 Meter entfernt. Fahren Sie mit dem Rad am Kanal entlang oder paddeln Sie zum See Roxen.",
    roxen: "Spaziergang zum See Roxen",
    roxenBody: "Folgen Sie dem Kanal rund 1,5 Kilometer nach Norden bis zum See. Besonders schön ist der Blick bei Sonnenuntergang.",
    vreta: "Klosterkirche Vreta",
    vretaBody: "Schwedens ältestes Kloster liegt rund 1,5 Kilometer von den Zelten entfernt. Vor Ort gibt es auch ein gemütliches Café.",
    linkoping: "Linköping (20 Minuten mit dem Auto)",
    linkopingBody: "Besuchen Sie den Dom oder das Freilichtmuseum Gamla Linköping. Restaurants und Einkaufsmöglichkeiten machen die Stadt auch bei Regen zu einem guten Ausflugsziel.",
    maps: "Umgebung in Google Maps öffnen →",
    contactTitle: "Brauchen Sie Hilfe?",
    footer: "Vielen Dank für Ihren Aufenthalt bei Go Glamping Sweden",
  };

  return (
    <div lang={lang} className="min-h-screen bg-background">
      <GuestLanguageHead lang={lang} title={t.sub} />
      {/* Hero */}
      <header className="relative h-[240px] sm:h-[300px] w-full overflow-hidden">
        <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-background" />
        <div className="relative h-full max-w-[520px] mx-auto px-4 flex flex-col justify-end pb-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/85 text-xs uppercase tracking-[0.2em]">{t.sub}</p>
            <div className="flex gap-1">
              {(["sv", "en", "de"] as const).map((l) => (
                <button
                  key={l}
                  type="button" lang={l} aria-label={languageNames[l]}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`min-h-11 min-w-11 text-xs px-2 rounded-full border ${lang === l ? "bg-white/20 text-white border-white/40" : "text-white/70 border-white/20 hover:bg-white/10"}`}
                >{l.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-white drop-shadow-md leading-tight">
            {personal?.firstName
              ? (translate(lang, `Hej ${personal.firstName}!`, `Hi ${personal.firstName}!`, `Hallo ${personal.firstName}!`))
              : t.h1}
          </h1>
        </div>
      </header>

      <main className="max-w-[520px] mx-auto p-4 space-y-6 -mt-4 relative">
        {/* Ert boende */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              {t.stayTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {personal?.tentIds && personal.tentIds.length > 0 && (
              <div className="rounded-xl bg-muted/40 p-3">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  {personal.tentIds.length > 1 ? translate(lang, "Era tält", "Your tents", "Ihre Zelte") : translate(lang, "Ert tält", "Your tent", "Ihr Zelt")}
                </div>
                <ul className="mt-1 space-y-0.5">
                  {personal.tentIds.map((id) => (
                    <li key={id} className="font-medium text-foreground">{TENT_NAMES[id] ? `${TENT_NAMES[id][0]} (${translate(lang, "Tält", "Tent", "Zelt")} ${TENT_NAMES[id][1]})` : id}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="text-muted-foreground">
              {t.checkout} <strong className="text-foreground">11:00</strong>
              {personal?.checkoutDate ? <span className="text-foreground/70"> · {personal.checkoutDate}</span> : null}
            </div>
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                {t.lockCode}
              </div>
              <GuestAccess key={guestToken} token={guestToken} lang={lang} />
            </div>
          </CardContent>
        </Card>

        {/* Sen utcheckning */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              {t.lateTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="font-medium text-foreground">{t.lateLead}</p>
            <p className="leading-relaxed text-foreground/85">{t.lateBody}</p>
            <div className="rounded-xl border bg-card p-3 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{t.lateItem}</span>
              </div>
              <div className="text-xs text-muted-foreground leading-relaxed">{t.lateHow}</div>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={handleLateCheckout}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors py-2.5 text-sm font-medium"
                >
                  {t.payCta}
                </button>
                {!isMobile && lateQr && (
                  <div className="flex flex-col items-center gap-1.5 pt-1">
                    <img src={lateQr} alt={translate(lang, "QR-kod för Swish", "Swish QR code", "QR-Code für Swish")} className="h-32 w-32 rounded" />
                    <p className="text-[11px] text-muted-foreground text-center">
                      {translate(lang, "Scanna med mobilen — Swish öppnas förifylld", "Scan with your phone — Swish opens prefilled", "Mit dem Smartphone scannen, um Swish mit dem vorausgefüllten Betrag zu öffnen.")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>


        {/* Bartruck — GULDPÄRLA */}
        <Card className="rounded-2xl shadow-md ring-2 ring-[#C9A227]/60 bg-gradient-to-br from-[#fdf6e1] via-card to-card relative overflow-hidden">
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#C9A227] text-white text-[11px] font-semibold px-2.5 py-1 shadow">
            <Star className="h-3 w-3 fill-white" /> {t.truckBadge}
          </div>
          <CardHeader className="pb-2">
            <p className="text-xs uppercase tracking-wide text-[#8a6a14] font-semibold">{t.truckLead}</p>
            <CardTitle className="font-serif text-xl flex items-center gap-2 text-foreground">
              <Beer className="h-5 w-5 text-[#C9A227]" />
              {t.truckTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="leading-relaxed text-foreground/90">{t.truckIntro}</p>
            <div>
              <div className="font-medium text-foreground mb-1">{t.truckWaits}</div>
              <ul className="space-y-1.5 text-foreground/85">
                <li className="flex gap-2"><span className="text-[#C9A227]">•</span>{t.truckP1}</li>
                <li className="flex gap-2"><span className="text-[#C9A227]">•</span>{t.truckP2}</li>
                <li className="flex gap-2"><span className="text-[#C9A227]">•</span>{t.truckP3}</li>
              </ul>
            </div>
            <p className="leading-relaxed text-foreground/85 italic">{t.truckOutro}</p>

            {/* Rabattkort — 10% på mat */}
            <div className="rounded-2xl border-2 border-dashed border-[#C9A227] bg-white/70 p-4 mt-2 relative overflow-hidden">
              <div className="absolute -top-3 -right-3 bg-[#C9A227] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow">
                -10%
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#8a6a14] font-semibold">
                {translate(lang, "Glampingrabatt", "Glamping discount", "Rabatt für Glampinggäste")}
              </div>
              <div className="font-serif text-xl text-foreground mt-0.5 leading-tight">
                {t.discountTitle}
              </div>
              <div className="text-xs text-foreground/70 mt-0.5">{t.discountSub}</div>
              <p className="text-xs text-foreground/85 leading-relaxed mt-2">{t.discountHow}</p>
              {(personal?.firstName || personal?.bookingNumber || personal?.checkinDate) && (
                <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#C9A227]/30 text-[11px]">
                  {personal?.firstName && (
                    <div>
                      <div className="text-muted-foreground uppercase tracking-wide">{t.discountGuest}</div>
                      <div className="font-medium text-foreground truncate">{personal.firstName}</div>
                    </div>
                  )}
                  {personal?.bookingNumber && (
                    <div>
                      <div className="text-muted-foreground uppercase tracking-wide">{t.discountBooking}</div>
                      <div className="font-mono font-medium text-foreground truncate">{personal.bookingNumber}</div>
                    </div>
                  )}
                  {(personal?.checkinDate || personal?.checkoutDate) && (
                    <div>
                      <div className="text-muted-foreground uppercase tracking-wide">{t.discountValid}</div>
                      <div className="font-medium text-foreground truncate">
                        {personal?.checkinDate ? personal.checkinDate.slice(5) : "—"}
                        {personal?.checkoutDate ? `→${personal.checkoutDate.slice(5)}` : ""}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="https://maps.app.goo.gl/Lj2yw1otjMWpNt5e6"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C9A227] text-white hover:bg-[#b08e1d] transition-colors py-2 text-sm font-medium"
              >
                <MapPin className="h-4 w-4" /> {t.truckMap}
              </a>
              <a
                href="https://www.instagram.com/vretaklosterbryggeri/"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#C9A227] text-[#8a6a14] hover:bg-[#C9A227]/10 transition-colors py-2 text-sm font-medium"
              >
                <Instagram className="h-4 w-4" /> {t.truckIg}
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Bra att veta */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              {t.knowTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row icon={<Key className="h-4 w-4" />} title={t.serviceCard}>{t.serviceCardBody}</Row>
            <Row icon={<Coffee className="h-4 w-4" />} title={t.breakfastInfo}>{t.breakfastInfoBody}</Row>
            <Row icon={<Car className="h-4 w-4" />} title={t.parking}>{t.parkingBody}</Row>
            <Row icon={<Volume2 className="h-4 w-4" />} title={t.mower}>{t.mowerBody}</Row>
            <Row icon={<Footprints className="h-4 w-4" />} title={t.slippers}>{t.slippersBody}</Row>
            <Row icon={<UtensilsCrossed className="h-4 w-4" />} title={t.food}>{t.foodBody}</Row>
            <Row icon={<Droplets className="h-4 w-4" />} title={t.dishes}>{t.dishesBody}</Row>
            <Row icon={<Heart className="h-4 w-4" />} title={t.consideration}>{t.considerationBody}</Row>
            <Row icon={<Wifi className="h-4 w-4" />} title={t.wifi}>{t.wifiBody}</Row>
            <Row icon={<Flame className="h-4 w-4" />} title={t.fire}>{t.fireBody}</Row>
            <Row icon={<Dog className="h-4 w-4" />} title={t.pets}>{t.petsBody}</Row>
          </CardContent>
        </Card>

        {/* Innan ni åker */}
        <Card className="rounded-2xl shadow-sm border-primary/30 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              {t.beforeLeave}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-foreground/85 leading-relaxed">{t.beforeIntro}</p>
            <ul className="space-y-2 pt-1">
              <CheckItem>{t.washUp}</CheckItem>
              <CheckItem>{t.trash}</CheckItem>
              <CheckItem>{t.dontForget}</CheckItem>
              <CheckItem>{t.leaveCard}</CheckItem>
              <CheckItem>{t.zip}</CheckItem>
            </ul>
            <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 flex items-start gap-2 text-xs">
              <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <span className="text-amber-900">{t.lostItems}</span>
            </div>
          </CardContent>
        </Card>

        {/* Att göra i närheten */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-serif text-lg flex items-center gap-2">
              <Trees className="h-5 w-5 text-primary" />
              {t.nearbyTitle}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <NearbyItem icon={<MapPin className="h-4 w-4" />} title={t.locks} body={t.locksBody} />
            <NearbyItem icon={<Waves className="h-4 w-4" />} title={t.sup} body={t.supBody} href={isSv ? "/sup" : `/sup?lang=${lang}`} cta={translate(lang, "Hyr SUP →", "Rent SUP →", "SUP mieten →")} />
            <NearbyItem icon={<Car className="h-4 w-4" />} title={t.rent} body={t.rentBody} />
            <NearbyItem icon={<Trees className="h-4 w-4" />} title={t.roxen} body={t.roxenBody} />
            <NearbyItem icon={<Coffee className="h-4 w-4" />} title={t.vreta} body={t.vretaBody} />
            <NearbyItem icon={<ShoppingBag className="h-4 w-4" />} title={t.linkoping} body={t.linkopingBody} />
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=Bergs+Slussar"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 mt-2 rounded-full border-2 border-primary text-primary hover:bg-primary/5 transition-colors py-2 text-sm font-medium w-full"
            >
              <MapPin className="h-4 w-4" /> {t.maps}
            </a>
          </CardContent>
        </Card>

        {/* Kontakt */}
        <Card className="rounded-2xl shadow-sm bg-card border-primary/20">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-foreground font-medium">
              <Mail className="h-5 w-5 text-primary" /> {t.contactTitle}
            </div>
            <div className="grid grid-cols-1 gap-2">
              <a
                href="mailto:hej@goglampingsweden.se"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors py-2.5 text-sm font-medium"
              >
                <Mail className="h-4 w-4" /> {t.email}
              </a>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground pt-2 pb-6">
          {t.footer}
        </p>
      </main>
      <LanguageProvider value={lang}>
        <ChatWidget />
      </LanguageProvider>
    </div>
  );
}

function Row({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-muted/30 p-3">
      <div className="rounded-full bg-primary/10 p-1.5 text-primary shrink-0">{icon}</div>
      <div>
        <div className="font-medium text-foreground">{title}</div>
        <p className="text-muted-foreground leading-relaxed">{children}</p>
      </div>
    </div>
  );
}

function CheckItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
      <span>{children}</span>
    </li>
  );
}

function NearbyItem({ icon, title, body, href, cta }: { icon: React.ReactNode; title: string; body: string; href?: string; cta?: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-muted/30 p-3">
      <div className="rounded-full bg-primary/10 p-1.5 text-primary shrink-0">{icon}</div>
      <div className="flex-1">
        <div className="font-medium text-foreground">{title}</div>
        <p className="text-muted-foreground leading-relaxed">{body}</p>
        {href && (
          <a
            href={href}
            className="inline-flex items-center gap-1 mt-2 text-primary font-medium text-xs hover:underline"
          >
            {cta ?? "Open →"}
          </a>
        )}
      </div>
    </div>
  );
}
