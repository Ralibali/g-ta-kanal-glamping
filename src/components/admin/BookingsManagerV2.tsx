import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, RefreshCw, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

type BookingRow = {
  id: string;
  booking_number: string;
  guest_name: string | null;
  email: string | null;
  phone: string | null;
  checkin_date: string | null;
  checkout_date: string | null;
  lang: string | null;
  raw: Record<string, unknown> | null;
};

type StaySummary = {
  tents: string[];
  guests: number;
  breakfast: number;
  fika: number;
};

type SyncStatus = {
  ok?: boolean;
  at?: string;
  finishedAt?: string;
  error?: string;
  bookings?: number;
  created?: number;
  updated?: number;
  linked?: number;
  cancelled?: number;
  unchanged?: number;
  waiting?: number;
  skipped?: string[];
  warnings?: string[];
  errors?: string[];
};

const TENT_LABELS: Record<string, string> = {
  sjobris: "Tält 1",
  naturkarnan: "Tält 2",
  lugnetsyta: "Tält 3",
};

function stayboostStatus(raw: BookingRow["raw"]): string | null {
  const link = raw && typeof raw === "object" ? (raw as { stayboost?: { status?: unknown } }).stayboost : null;
  return typeof link?.status === "string" ? link.status : null;
}

function formatTime(value: string | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("sv-SE", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Stockholm" });
}

export function BookingsManagerV2() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [summaries, setSummaries] = useState<Record<string, StaySummary>>({});
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [search, setSearch] = useState("");

  const loadStatus = async () => {
    const { data } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", "stayboost_sync_status")
      .maybeSingle();
    setStatus((data?.value as SyncStatus | null | undefined) ?? null);
  };

  const load = async () => {
    setLoading(true);
    const { data: bookingRows, error } = await supabase
      .from("bookings")
      .select("id, booking_number, guest_name, email, phone, checkin_date, checkout_date, lang, raw")
      .order("checkin_date", { ascending: true, nullsFirst: false })
      .limit(1000);

    if (error) {
      toast.error(`Kunde inte ladda bokningar: ${error.message}`);
      setLoading(false);
      return;
    }

    const rows = (bookingRows ?? []) as unknown as BookingRow[];
    setBookings(rows);
    const bookingNumbers = rows.map((row) => row.booking_number);
    const next: Record<string, StaySummary> = {};

    if (bookingNumbers.length > 0) {
      const { data: stayRows } = await supabase
        .from("tent_stays")
        .select("booking_number, tent_id, guests, breakfast_csv_quantity, breakfast_addon_quantity, fikapase_csv_quantity, fikapase_addon_quantity")
        .in("booking_number", bookingNumbers);

      for (const stay of stayRows ?? []) {
        const bookingNumber = String(stay.booking_number);
        const summary = next[bookingNumber] ?? { tents: [], guests: 0, breakfast: 0, fika: 0 };
        const tentId = String(stay.tent_id ?? "");
        if (tentId && !summary.tents.includes(tentId)) summary.tents.push(tentId);
        summary.guests += Number(stay.guests ?? 0);
        summary.breakfast += Number(stay.breakfast_csv_quantity ?? 0) + Number(stay.breakfast_addon_quantity ?? 0);
        summary.fika += Number(stay.fikapase_csv_quantity ?? 0) + Number(stay.fikapase_addon_quantity ?? 0);
        next[bookingNumber] = summary;
      }
    }

    setSummaries(next);
    setLoading(false);
  };

  useEffect(() => {
    void load();
    void loadStatus();
  }, []);

  const syncNow = async () => {
    setSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-stayboost-bookings", { method: "POST" });
      if (error) {
        const detail = await (error as { context?: Response }).context?.json?.().catch(() => null);
        throw new Error(detail?.detail ?? detail?.error ?? error.message);
      }
      const result = data as SyncStatus;
      if (result.errors?.length) toast.warning(`Synken klar med ${result.errors.length} fel. Se detaljerna nedan.`);
      else toast.success("Bokningarna är synkade med StayBoost.");
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Synken misslyckades.");
    } finally {
      await loadStatus();
      setSyncing(false);
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return bookings;
    return bookings.filter((booking) => [
      booking.booking_number,
      booking.guest_name,
      booking.phone,
      booking.email,
    ].some((value) => value?.toLowerCase().includes(query)));
  }, [bookings, search]);

  const problems = [...(status?.errors ?? []), ...(status?.skipped ?? [])];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">Bokningar</h1>
          <p className="mt-1 text-sm text-muted-foreground">Bokningarna hämtas från StayBoost. Städ, frukost och ankomstutskick använder samma uppgifter.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading || syncing}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Uppdatera listan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {status?.ok === false ? <AlertTriangle className="h-5 w-5 text-destructive" /> : <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            StayBoost-synk
          </CardTitle>
          <CardDescription>
            Synken körs automatiskt. Nya bokningar, ändrade datum och avbokningar i StayBoost förs över hit. Bokningar som väntar på betalning visas först när de är betalda.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void syncNow()} disabled={syncing}>
              {syncing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Synka nu
            </Button>
            <a href="https://stayboost.se/app/bokningar" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm underline">
              Öppna bokningarna i StayBoost <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3 text-sm">
            {!status && <p className="text-muted-foreground">Ingen synk har körts ännu.</p>}
            {status && (
              <div className="space-y-1">
                <p>Senaste synk: <strong>{formatTime(status.finishedAt ?? status.at)}</strong>{status.ok === false && <span className="text-destructive"> · misslyckades</span>}</p>
                {status.error && <p className="text-destructive">{status.error}</p>}
                {status.bookings !== undefined && (
                  <p className="text-muted-foreground">
                    {status.bookings} vistelser i StayBoost · {status.created ?? 0} nya · {status.updated ?? 0} ändrade · {status.cancelled ?? 0} avbokade · {status.linked ?? 0} kopplade från Sirvoy · {status.waiting ?? 0} väntar på betalning
                  </p>
                )}
              </div>
            )}
          </div>
          {problems.length > 0 && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
              <p className="mb-1 font-medium">Behöver åtgärdas</p>
              <ul className="list-disc space-y-0.5 pl-5">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>
            </div>
          )}
          {!!status?.warnings?.length && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
              <p className="mb-1 font-medium">Kontrollera</p>
              <ul className="list-disc space-y-0.5 pl-5">{status.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bokningar</CardTitle>
          <CardDescription>Telefon visas i samma +landsnummer-format som används för SMS.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Sök namn, bokningsnummer, telefon eller e-post" />
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bokning</TableHead>
                  <TableHead>Gäst</TableHead>
                  <TableHead>Vistelse</TableHead>
                  <TableHead>Tält / gäster</TableHead>
                  <TableHead>Tillägg</TableHead>
                  <TableHead>Telefon</TableHead>
                  <TableHead>E-post</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((booking) => {
                  const summary = summaries[booking.booking_number];
                  const linked = stayboostStatus(booking.raw);
                  return (
                    <TableRow key={booking.id} className={linked === "cancelled" ? "opacity-60" : undefined}>
                      <TableCell className="font-mono font-medium">
                        {booking.booking_number}
                        {linked === "cancelled" && <Badge variant="destructive" className="ml-2">Avbokad</Badge>}
                      </TableCell>
                      <TableCell>{booking.guest_name ?? "—"}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs">{booking.checkin_date ?? "—"}<br />{booking.checkout_date ?? "—"}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {summary?.tents.map((tent) => <Badge key={tent} variant="outline">{TENT_LABELS[tent] ?? tent}</Badge>)}
                          {summary && <Badge variant="secondary">{summary.guests} gäster</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {!!summary?.breakfast && <Badge>{summary.breakfast} frukost</Badge>}
                          {!!summary?.fika && <Badge variant="secondary">{summary.fika} fika</Badge>}
                          {!summary?.breakfast && !summary?.fika && "—"}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-xs">{booking.phone ?? <span className="text-destructive">Saknas</span>}</TableCell>
                      <TableCell className="max-w-[220px] truncate text-xs" title={booking.email ?? ""}>{booking.email ?? "—"}</TableCell>
                    </TableRow>
                  );
                })}
                {!loading && filtered.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">Inga bokningar hittades.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
