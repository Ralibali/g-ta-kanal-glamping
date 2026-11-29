// Orchestrates one StayBoost sync run against a small storage interface, so the
// order of writes can be tested without a database. The Edge Function provides
// the Supabase-backed store; tests provide an in-memory one.
import {
  groupFeed,
  missingFromFeed,
  parseFeed,
  planGroup,
  type BookingRow,
  type ExistingBooking,
  type ExistingStay,
  type Feed,
  type StayRow,
} from "./stayboost-sync.ts";

export type StoredStay = ExistingStay & { id: string };
export type StoreError = Error & { code?: string };

export interface SyncStore {
  loadBookings(numbers: string[]): Promise<ExistingBooking[]>;
  loadStays(numbers: string[]): Promise<StoredStay[]>;
  updateBooking(bookingNumber: string, patch: Record<string, unknown>): Promise<void>;
  upsertBooking(row: BookingRow): Promise<void>;
  updateStaysOfBooking(bookingNumber: string, patch: Record<string, unknown>): Promise<void>;
  deleteStaysOfBooking(bookingNumber: string): Promise<void>;
  insertStay(row: Record<string, unknown>): Promise<void>;
  updateStay(id: string, row: Record<string, unknown>): Promise<void>;
  deleteStay(id: string): Promise<void>;
  recalculate(bookingNumbers: string[]): Promise<void>;
  syncedInWindow(
    from: string,
    to: string,
  ): Promise<{ booking_number: string; checkin_date: string | null; raw: Record<string, unknown> | null }[]>;
  saveStatus(value: Record<string, unknown>): Promise<void>;
}

export type FeedResponse = { ok: boolean; status: number; body: unknown };

export type SyncSummary = {
  ok: boolean;
  at: string;
  finishedAt?: string;
  error?: string;
  feedGeneratedAt?: string;
  window?: Feed["window"];
  bookings?: number;
  created: number;
  updated: number;
  linked: number;
  cancelled: number;
  unchanged: number;
  waiting: number;
  skipped: string[];
  warnings: string[];
  errors: string[];
};

// Values recalculated from the website's own add-on orders. An update never overwrites them.
const ADDON_DERIVED = ["breakfast_addon_quantity", "fikapase_addon_quantity", "late_checkout_addon"];

const message = (error: unknown) =>
  error instanceof Error
    ? error.message
    : typeof error === "object" && error && "message" in error
      ? String((error as { message: unknown }).message)
      : String(error);

const emptySummary = (at: string): SyncSummary => ({
  ok: false,
  at,
  created: 0,
  updated: 0,
  linked: 0,
  cancelled: 0,
  unchanged: 0,
  waiting: 0,
  skipped: [],
  warnings: [],
  errors: [],
});

export async function runStayboostSync(args: {
  store: SyncStore;
  fetchFeed: () => Promise<FeedResponse>;
  now: string;
}): Promise<SyncSummary> {
  const { store, fetchFeed, now } = args;
  const fail = async (error: string) => {
    const summary = { ...emptySummary(now), error };
    await store.saveStatus(summary);
    return summary;
  };

  let feed: Feed | null;
  try {
    const response = await fetchFeed();
    if (!response.ok) {
      const body = response.body;
      const code = body && typeof body === "object" && "error" in body ? ` (${String((body as { error: unknown }).error)})` : "";
      return await fail(`StayBoost svarade ${response.status}${code}. Ingenting ändrades.`);
    }
    feed = parseFeed(response.body);
  } catch (error) {
    return await fail(`StayBoost kunde inte nås: ${message(error)}. Ingenting ändrades.`);
  }
  if (!feed) return await fail("StayBoost skickade ett okänt format. Ingenting ändrades.");

  const groups = groupFeed(feed);
  const numbers = [...groups.keys()];
  const bookings = new Map<string, ExistingBooking>();
  const stays = new Map<string, StoredStay[]>();
  try {
    for (let index = 0; index < numbers.length; index += 100) {
      const chunk = numbers.slice(index, index + 100);
      const [bookingRows, stayRows] = await Promise.all([store.loadBookings(chunk), store.loadStays(chunk)]);
      for (const row of bookingRows) bookings.set(row.booking_number, row);
      for (const row of stayRows) stays.set(row.booking_number, [...(stays.get(row.booking_number) ?? []), row]);
    }
  } catch (error) {
    return await fail(`Kunde inte läsa bokningar: ${message(error)}`);
  }

  // Some databases compute `guests` themselves. Detect it once and stop sending it.
  let sendGuests = true;
  const writeStay = async (row: StayRow, id?: string) => {
    const attempt = () => {
      const payload: Record<string, unknown> = { ...row };
      if (!sendGuests) delete payload.guests;
      if (!id) return store.insertStay(payload);
      for (const key of ADDON_DERIVED) delete payload[key];
      return store.updateStay(id, payload);
    };
    try {
      await attempt();
    } catch (error) {
      if ((error as StoreError)?.code !== "428C9" || !sendGuests) throw error;
      sendGuests = false;
      await attempt();
    }
  };

  const summary = emptySummary(now);
  const touched: string[] = [];

  for (const [bookingNumber, feedStays] of groups) {
    const existing = bookings.get(bookingNumber) ?? null;
    const existingStays = stays.get(bookingNumber) ?? [];
    const plan = planGroup({ bookingNumber, stays: feedStays, existing, existingStays, now });
    try {
      if (plan.kind === "unchanged") summary.unchanged += 1;
      else if (plan.kind === "waiting_for_payment") summary.waiting += 1;
      else if (plan.kind === "skipped") summary.skipped.push(`${bookingNumber}: ${plan.reason}`);
      else if (plan.kind === "link_legacy") {
        if (Object.keys(plan.contact).length) await store.updateStaysOfBooking(bookingNumber, plan.contact);
        await store.updateBooking(bookingNumber, { ...plan.contact, raw: plan.raw, updated_at: now });
        summary.linked += 1;
      } else if (plan.kind === "cancel") {
        await store.deleteStaysOfBooking(bookingNumber);
        await store.updateBooking(bookingNumber, {
          raw: plan.raw,
          updated_at: now,
          // Prevents the arrival message for a cancelled stay.
          ...(plan.stampReminder ? { reminder_5d_sent_at: now } : {}),
        });
        touched.push(bookingNumber);
        summary.cancelled += 1;
      } else {
        // Tents that keep their room and arrival date are updated in place, so
        // their ids and the website's add-on quantities survive.
        const remaining = new Map<string, StoredStay[]>();
        for (const stay of existingStays) {
          const key = `${stay.room_id ?? ""}|${stay.checkin_date}`;
          remaining.set(key, [...(remaining.get(key) ?? []), stay]);
        }
        for (const row of plan.stays) {
          const match = remaining.get(`${row.room_id ?? ""}|${row.checkin_date}`)?.shift();
          await writeStay(row, match?.id);
        }
        for (const stale of [...remaining.values()].flat()) await store.deleteStay(stale.id);
        // The booking row carries the new fingerprint and is written last, so a
        // failed step above is retried on the next run.
        await store.upsertBooking(plan.booking);
        touched.push(bookingNumber);
        summary.warnings.push(...plan.warnings);
        if (existing) summary.updated += 1;
        else summary.created += 1;
      }
    } catch (error) {
      summary.errors.push(`${bookingNumber}: ${message(error)}`);
    }
  }

  if (touched.length) {
    try {
      await store.recalculate(touched);
    } catch (error) {
      summary.errors.push(`Tilläggssynk: ${message(error)}`);
    }
  }

  try {
    const missing = missingFromFeed(feed, await store.syncedInWindow(feed.window.from, feed.window.to));
    if (missing.length) summary.warnings.push(`Finns inte längre i StayBoost, kontrollera: ${missing.join(", ")}`);
  } catch (error) {
    summary.warnings.push(`Kunde inte kontrollera borttagna bokningar: ${message(error)}`);
  }

  const result: SyncSummary = {
    ...summary,
    ok: summary.errors.length === 0,
    finishedAt: new Date().toISOString(),
    feedGeneratedAt: feed.generatedAt,
    window: feed.window,
    bookings: feed.bookings.length,
  };
  await store.saveStatus(result);
  return result;
}
