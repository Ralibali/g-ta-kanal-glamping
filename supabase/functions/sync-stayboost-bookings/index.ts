// Pulls StayBoost's operations feed and keeps `bookings` / `tent_stays` current
// for the cleaning schedule, breakfast list and arrival messages. Replaces the
// manual Sirvoy CSV import. Runs from cron (service role) or the admin button.
//
// Secrets: STAYBOOST_FEED_TOKEN (same value as StayBoost's OPERATIONS_FEED_TOKEN),
// optional STAYBOOST_FEED_URL.
import { requireAdminOrService } from "../_shared/require-admin.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { runStayboostSync, type StoreError, type StoredStay, type SyncStore } from "../_shared/stayboost-sync-runner.ts";
import type { ExistingBooking } from "../_shared/stayboost-sync.ts";

const DEFAULT_FEED_URL = "https://dzicbkhtiafhsfizlxzw.supabase.co/functions/v1/operations-feed";
const STATUS_KEY = "stayboost_sync_status";
const BOOKING_COLUMNS =
  "id, booking_number, sirvoy_booking_no, guest_name, guest_first_name, email, phone, address, country_code, checkin_date, checkout_date, tent_id, tent_name, amount, lang, language, reminder_5d_sent_at, raw";
const STAY_COLUMNS =
  "id, booking_number, room_id, tent_id, checkin_date, checkout_date, adults, children, breakfast_csv_quantity, fikapase_csv_quantity, late_checkout_csv, dietary, dietary_note, import_source";

const asError = (error: { message: string; code?: string }): StoreError =>
  Object.assign(new Error(error.message), { code: error.code });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const denied = await requireAdminOrService(req, corsHeaders);
  if (denied) return denied;

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const check = async (query: PromiseLike<{ error: { message: string; code?: string } | null }>) => {
    const { error } = await query;
    if (error) throw asError(error);
  };

  const store: SyncStore = {
    async loadBookings(numbers) {
      const { data, error } = await db.from("bookings").select(BOOKING_COLUMNS).in("booking_number", numbers);
      if (error) throw asError(error);
      return (data ?? []) as ExistingBooking[];
    },
    async loadStays(numbers) {
      const { data, error } = await db.from("tent_stays").select(STAY_COLUMNS).in("booking_number", numbers);
      if (error) throw asError(error);
      return (data ?? []) as StoredStay[];
    },
    updateBooking: (bookingNumber, patch) =>
      check(db.from("bookings").update(patch).eq("booking_number", bookingNumber)),
    upsertBooking: (row) => check(db.from("bookings").upsert(row, { onConflict: "booking_number" })),
    updateStaysOfBooking: (bookingNumber, patch) =>
      check(db.from("tent_stays").update(patch).eq("booking_number", bookingNumber)),
    deleteStaysOfBooking: (bookingNumber) =>
      check(db.from("tent_stays").delete().eq("booking_number", bookingNumber)),
    insertStay: (row) => check(db.from("tent_stays").insert(row)),
    updateStay: (id, row) => check(db.from("tent_stays").update(row).eq("id", id)),
    deleteStay: (id) => check(db.from("tent_stays").delete().eq("id", id)),
    recalculate: (bookingNumbers) =>
      check(db.rpc("recalculate_operations_for_booking_numbers", { p_booking_numbers: bookingNumbers })),
    async syncedInWindow(from, to) {
      const { data, error } = await db
        .from("bookings")
        .select("booking_number, checkin_date, raw")
        .eq("raw->stayboost->>status", "confirmed")
        .gte("checkin_date", from)
        .lt("checkin_date", to);
      if (error) throw asError(error);
      return (data ?? []) as { booking_number: string; checkin_date: string | null; raw: Record<string, unknown> | null }[];
    },
    async saveStatus(value) {
      const { error } = await db
        .from("app_settings")
        .upsert({ key: STATUS_KEY, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
      if (error) console.error("Could not store sync status", error.message);
    },
  };

  const token = Deno.env.get("STAYBOOST_FEED_TOKEN")?.trim();
  if (!token) {
    const at = new Date().toISOString();
    await store.saveStatus({ ok: false, at, error: "STAYBOOST_FEED_TOKEN saknas i webbplatsens hemligheter." });
    return json({ error: "feed_not_configured" }, 503);
  }

  const summary = await runStayboostSync({
    store,
    now: new Date().toISOString(),
    fetchFeed: async () => {
      const response = await fetch(Deno.env.get("STAYBOOST_FEED_URL")?.trim() || DEFAULT_FEED_URL, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(20_000),
      });
      return { ok: response.ok, status: response.status, body: await response.json().catch(() => null) };
    },
  });
  if (summary.error) return json(summary, 502);
  return json(summary, summary.errors.length ? 207 : 200);
});
