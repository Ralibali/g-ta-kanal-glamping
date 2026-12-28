import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { eventNightList, money, season, stayDate } from "@/data/season";
import { t, useLang } from "@/i18n/LanguageContext";

export default function SeasonPrices({ compact = false }: { compact?: boolean }) {
  const lang = useLang();
  const details = useRef<HTMLDetailsElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#priser" && details.current) {
      details.current.open = true;
      details.current.scrollIntoView?.({ block: "start" });
    }
  }, [hash]);
  const price = (amount: number) => money(amount, lang);
  const first = stayDate(season.firstNight, lang);
  const last = stayDate(season.lastNight, lang);
  const heading = t(lang, "Priser och tillval", "Prices and extras", "Preise und Extras");
  const rows = [
    [t(lang, "Barn 0–3 år", "Children aged 0–3", "Kinder von 0 bis 3 Jahren"), t(lang, "Gratis", "Free", "Kostenlos")],
    [t(lang, "Barn 4–12 år, per barn", "Children aged 4–12, per child", "Kinder von 4 bis 12 Jahren, pro Kind"), price(season.child)],
    [t(lang, "Husdjur i valfritt tält", "Pet in any tent", "Haustier in jedem Zelt möglich"), price(season.pet)],
    [t(lang, "Tidig incheckning kl. 12", "Early check-in at noon", "Frühe Anreise um 12 Uhr"), price(season.earlyArrival)],
    [t(lang, "Sen utcheckning kl. 12", "Late check-out at noon", "Späte Abreise um 12 Uhr"), price(season.lateDeparture)],
    [t(lang, "Avbokningsskydd", "Cancellation protection", "Stornoschutz"), price(season.protection)],
  ];
  const content = <div className="space-y-3 pb-3 text-sm leading-relaxed">
    <p>{t(lang, `Pris per natt och tält för nätterna ${first}–${last}.`,
      `Price per night and tent from ${first} to ${last} inclusive.`,
      `Preis pro Nacht und Zelt vom ${first} bis einschließlich ${last}.`)}</p>
    <table className="w-full border-collapse text-left tabular-nums">
      <thead><tr className="border-b border-border">
        <th scope="col" className="py-2 pr-2">{t(lang, "Vuxna", "Adults", "Erw.")}</th>
        <th scope="col" className="px-1 py-2">{t(lang, "Vardag", "Weekday", "Werktag")}</th>
        <th scope="col" className="px-1 py-2">{t(lang, "Fre–lör", "Fri–Sat", "Fr–Sa")}</th>
        <th scope="col" className="py-2 pl-1">Event</th>
      </tr></thead>
      <tbody>{season.adultRates.map((rate, i) => <tr key={rate} className="border-b border-border">
        <th scope="row" className="py-2 pr-2 font-medium">{i + 1}{i > 1 ? "*" : ""}</th>
        <td className="whitespace-nowrap px-1 py-2">{price(rate)}</td>
        <td className="whitespace-nowrap px-1 py-2">{price(season.weekendRates[i])}</td>
        <td className="whitespace-nowrap py-2 pl-1">{price(season.eventRates[i])}</td>
      </tr>)}</tbody>
    </table>
    <p>{t(lang, `* Tält 1 och 2. Eventpris gäller nätterna ${eventNightList(lang)}.`,
      `* Tents 1 and 2. Event rates apply on the nights of ${eventNightList(lang)}.`,
      `* Zelt 1 und 2. Der Eventpreis gilt für die Nächte ${eventNightList(lang)}.`)}</p>
    <p className="font-medium">{t(lang, "Barn och tillval betalas en gång per bokning. Från 13 år gäller vuxenpris.",
      "Children and extras are charged once per booking. Adult rates apply from age 13.",
      "Kinderpreise und Extras gelten einmal pro Buchung. Ab 13 Jahren gilt der Erwachsenenpreis.")}</p>
    <dl className="grid gap-x-8 md:grid-cols-2">
      {rows.map(([label, amount]) => <div key={label} className="flex items-baseline justify-between gap-3 border-b border-border py-2">
        <dt>{label}</dt><dd className="whitespace-nowrap font-medium tabular-nums">{amount}</dd>
      </div>)}
    </dl>
    <p>{t(lang, "Avgiften för avbokningsskyddet återbetalas aldrig.",
      "The cancellation protection fee is never refunded.",
      "Die Gebühr für den Stornoschutz wird nie erstattet.")}</p>
    <p>{t(lang,
      "Alla priser inkluderar moms. Tidig ankomst och sen avresa erbjuds i mån av plats. I kalendern ser du vad som går att boka för dina datum.",
      "All prices include VAT. Early arrival and late departure depend on availability. Check the calendar for your dates.",
      "Alle Preise enthalten die Mehrwertsteuer. Frühe Anreise und späte Abreise sind je nach Verfügbarkeit möglich. Freie Termine finden Sie im Kalender.")}</p>
  </div>;
  return compact
    ? <details ref={details} id="priser" className="mb-4 scroll-mt-24 border-y border-border">
        <summary className="cursor-pointer py-3 font-medium">{heading} · {t(lang, "Barn, husdjur och tider", "Children, pets and times", "Kinder, Haustiere und Zeiten")}</summary>
        {content}
      </details>
    : <section id="priser" className="scroll-mt-24"><h2 className="mb-3 font-serif text-xl font-bold">{heading}</h2>{content}</section>;
}
