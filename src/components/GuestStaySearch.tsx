import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { money, season, stayDate } from "@/data/season";
import { useLang, t } from "@/i18n/LanguageContext";
import { bookingConfig } from "@/lib/booking-provider";
import {
  inSeason,
  isCurrentSearch,
  lastCheckout,
  nextDay,
  searchReception,
  UnverifiedSearchTime,
} from "@/lib/reception";

type Result = Awaited<ReturnType<typeof searchReception>>;
const field = "block min-h-11 w-full rounded-md border border-input bg-background px-2 text-base";

export default function GuestStaySearch() {
  const lang = useLang();
  const label = (sv: string, en: string, de: string) => t(lang, sv, en, de);
  const [query, setQuery] = useState({ checkin: "", checkout: "", adults: 2 });
  const [searchState, setState] = useState<Result | "busy" | "error" | "dates" | "expired" | null>(null);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  useEffect(() => {
    if (!searchState || typeof searchState !== "object") return;
    const expire = () => setState((previous) => (previous === searchState ? "expired" : previous));
    const check = () => {
      if (!isCurrentSearch(searchState.expiresAt)) expire();
    };
    const timer = window.setTimeout(expire, Math.max(0, searchState.expiresAt - Date.now()));
    window.addEventListener("pageshow", check);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    check();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pageshow", check);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [searchState]);
  if (bookingConfig.provider !== "stayboost") return null;
  const slug = bookingConfig.slug;
  function guardLink(event: MouseEvent<HTMLAnchorElement>) {
    if (searchState && typeof searchState === "object" && !isCurrentSearch(searchState.expiresAt)) {
      event.preventDefault();
      setState("expired");
    }
  }
  function edit(changes: Partial<typeof query>) {
    current.current?.abort();
    current.current = null;
    setState(null);
    setQuery({ ...query, ...changes });
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    current.current?.abort();
    if (!inSeason(query)) {
      setState("dates");
      return;
    }
    const request = new AbortController();
    current.current = request;
    setState("busy");
    const timeout = setTimeout(() => request.abort(), 9000);
    try {
      const result = await searchReception(slug, query, lang, request.signal);
      if (current.current === request) setState(result);
    } catch (error) {
      if (current.current === request) setState(error instanceof UnverifiedSearchTime ? "expired" : "error");
    } finally {
      clearTimeout(timeout);
    }
  }
  const state =
    searchState && typeof searchState === "object" && !isCurrentSearch(searchState.expiresAt)
      ? "expired"
      : searchState;
  return (
    <details className="border-b pb-2 text-sm">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">
        {label("Vilka tält är lediga?", "Which tents are available?", "Welche Zelte sind frei?")}
      </summary>
      <form className="space-y-2" onSubmit={submit}>
        <label className="block">
          {label("Ankomst", "Arrival", "Anreise")}
          <input
            type="date"
            required
            className={field}
            min={season.firstNight}
            max={season.lastNight}
            value={query.checkin}
            onChange={(e) =>
              edit({
                checkin: e.target.value,
                checkout: e.target.value >= query.checkout ? "" : query.checkout,
              })
            }
          />
        </label>
        <label className="block">
          {label("Avresa", "Departure", "Abreise")}
          <input
            type="date"
            required
            className={field}
            min={nextDay(query.checkin || season.firstNight)}
            max={lastCheckout}
            value={query.checkout}
            onChange={(e) => edit({ checkout: e.target.value })}
          />
        </label>
        <label className="block">
          {label("Vuxna", "Adults", "Erwachsene")}
          <select
            className={field}
            value={query.adults}
            onChange={(e) => edit({ adults: Number(e.target.value) })}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button
          className="min-h-11 w-full rounded-full bg-primary text-primary-foreground"
          disabled={state === "busy"}
        >
          {state === "busy"
            ? label("Söker…", "Searching…", "Suche…")
            : state === "expired"
              ? label("Sök igen", "Search again", "Erneut suchen")
              : label(
                  "Visa pris och lediga tält",
                  "Check availability and prices",
                  "Verfügbarkeit und Preise prüfen",
                )}
        </button>
        <div role="status" className="space-y-2">
          {state === "expired" &&
            label(
              "Sök igen för att se aktuella priser och lediga tält. Dina val finns kvar.",
              "Search again for current prices and availability. Your choices are still here.",
              "Suchen Sie erneut nach aktuellen Preisen und freien Zelten. Ihre Auswahl bleibt erhalten.",
            )}
          {state === "dates" &&
            label(
              "Välj 1–30 nätter under säsongen.",
              "Choose 1–30 nights within the season.",
              "Wählen Sie 1–30 Nächte innerhalb der Saison.",
            )}
          {state === "error" &&
            label(
              "Sökningen fungerar inte just nu. Prova kalendern.",
              "Search is unavailable. Try the calendar.",
              "Suche nicht verfügbar. Nutzen Sie den Kalender.",
            )}
          {state &&
            typeof state === "object" &&
            (state.offers.length ? (
              <>
                {state.alternative && (
                  <strong>{label("Andra lediga datum", "Alternative dates", "Alternative Termine")}</strong>
                )}
                {state.offers.map((o) => (
                  <a
                    className="block rounded-md border p-3 underline"
                    key={o.href}
                    href={o.href}
                    onClick={guardLink}
                    onAuxClick={guardLink}
                    onContextMenu={guardLink}
                  >
                    {o.name} · {money(o.total, lang)}
                    <br />
                    {stayDate(o.checkin, lang)} – {stayDate(o.checkout, lang)}
                  </a>
                ))}
                <p>
                  {label(
                    "Pris för hela vistelsen före tillval och rabatter. Granska och bekräfta i bokningen.",
                    "Stay total before extras and discounts. Review and confirm when booking.",
                    "Gesamtpreis vor Extras und Rabatten. Bei der Buchung prüfen und bestätigen.",
                  )}
                </p>
              </>
            ) : (
              label(
                "Inga lediga tält hittades. Prova andra datum.",
                "No tents found. Try other dates.",
                "Keine freien Zelte gefunden. Andere Daten versuchen.",
              )
            ))}
        </div>
        <a className="block py-2 underline" href={(lang === "sv" ? "" : "/" + lang) + "/boka"}>
          {label(
            "Bokningskalender och resor med barn",
            "Calendar and bookings with children",
            "Kalender und Buchungen mit Kindern",
          )}
        </a>
      </form>
    </details>
  );
}
