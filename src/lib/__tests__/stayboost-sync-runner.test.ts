import { describe, expect, it } from "vitest";
import {
  runStayboostSync,
  type StoredStay,
  type SyncStore,
} from "../../../supabase/functions/_shared/stayboost-sync-runner";
import type { BookingRow, ExistingBooking } from "../../../supabase/functions/_shared/stayboost-sync";

const NOW = "2026-11-29T02:00:00.000Z";

const feedStay = (patch: Record<string, unknown> = {}) => ({
  id: "b1",
  reference: "SB-1F2E3D4C5B",
  sirvoyReference: null,
  source: "direct",
  status: "confirmed",
  stayStatus: "expected",
  unit: { id: "u3", name: "Lugnets yta", externalRef: "3" },
  checkin: "2027-06-10",
  checkout: "2027-06-12",
  nights: 2,
  guests: 2,
  adults: 2,
  childrenAges: [],
  guest: { name: "Anna Gäst", email: "anna@example.test", phone: "+46701234567", language: "sv" },
  payment: { status: "paid", method: "stripe", amount: 4990 },
  addons: [{ name: "Frukost", quantity: 2, priceType: "per_night", fulfillmentType: "each_morning", deliveries: [
    { date: "2027-06-11", quantity: 2, done: false }, { date: "2027-06-12", quantity: 2, done: false },
  ] }],
  internalNotes: null,
  createdAt: NOW,
  updatedAt: NOW,
  ...patch,
});

const feed = (bookings: unknown[]) => ({
  version: 1,
  generatedAt: NOW,
  property: { slug: "anlaggning-c96440", name: "Bergs Slussar Glamping" },
  window: { from: "2026-10-30", to: "2028-01-03" },
  units: [],
  bookings,
});

class MemoryStore implements SyncStore {
  bookings: (ExistingBooking & Record<string, unknown>)[] = [];
  stays: (StoredStay & Record<string, unknown>)[] = [];
  log: string[] = [];
  status: Record<string, unknown> | null = null;
  generatedGuests = false;
  failInsertFor: string | null = null;
  private nextId = 1;

  async loadBookings(numbers: string[]) {
    return this.bookings.filter((row) => numbers.includes(row.booking_number));
  }
  async loadStays(numbers: string[]) {
    return this.stays.filter((row) => numbers.includes(row.booking_number));
  }
  async updateBooking(bookingNumber: string, patch: Record<string, unknown>) {
    this.log.push(`updateBooking ${bookingNumber}`);
    for (const row of this.bookings) if (row.booking_number === bookingNumber) Object.assign(row, patch);
  }
  async upsertBooking(row: BookingRow) {
    this.log.push(`upsertBooking ${row.booking_number}`);
    const existing = this.bookings.find((booking) => booking.booking_number === row.booking_number);
    if (existing) Object.assign(existing, row);
    else this.bookings.push({ id: `g${this.nextId++}`, reminder_5d_sent_at: null, ...row } as never);
  }
  async updateStaysOfBooking(bookingNumber: string, patch: Record<string, unknown>) {
    this.log.push(`updateStaysOfBooking ${bookingNumber}`);
    for (const row of this.stays) if (row.booking_number === bookingNumber) Object.assign(row, patch);
  }
  async deleteStaysOfBooking(bookingNumber: string) {
    this.log.push(`deleteStaysOfBooking ${bookingNumber}`);
    this.stays = this.stays.filter((row) => row.booking_number !== bookingNumber);
  }
  async insertStay(row: Record<string, unknown>) {
    if (this.generatedGuests && "guests" in row)
      throw Object.assign(new Error('cannot insert a non-DEFAULT value into column "guests"'), { code: "428C9" });
    if (this.failInsertFor === row.booking_number) throw new Error("insert failed");
    this.log.push(`insertStay ${row.booking_number} ${row.tent_id}`);
    this.stays.push({ id: `s${this.nextId++}`, ...row } as never);
  }
  async updateStay(id: string, row: Record<string, unknown>) {
    this.log.push(`updateStay ${id} ${Object.keys(row).filter((key) => key.endsWith("_addon_quantity") || key === "late_checkout_addon").join(",")}`);
    Object.assign(this.stays.find((stay) => stay.id === id)!, row);
  }
  async deleteStay(id: string) {
    this.log.push(`deleteStay ${id}`);
    this.stays = this.stays.filter((stay) => stay.id !== id);
  }
  async recalculate(bookingNumbers: string[]) {
    this.log.push(`recalculate ${bookingNumbers.join(",")}`);
  }
  async syncedInWindow() {
    return this.bookings.map((row) => ({ booking_number: row.booking_number, checkin_date: row.checkin_date, raw: row.raw }));
  }
  async saveStatus(value: Record<string, unknown>) {
    this.status = value;
  }
}

const run = (store: MemoryStore, body: unknown, ok = true, status = 200) =>
  runStayboostSync({ store, now: NOW, fetchFeed: async () => ({ ok, status, body }) });

describe("StayBoost sync run", () => {
  it("writes tents before the booking row and recalculates add-ons once", async () => {
    const store = new MemoryStore();
    const summary = await run(store, feed([feedStay()]));
    expect(summary).toMatchObject({ ok: true, created: 1, bookings: 1, errors: [] });
    expect(store.log).toEqual([
      "insertStay SB-1F2E3D4C5B lugnetsyta",
      "upsertBooking SB-1F2E3D4C5B",
      "recalculate SB-1F2E3D4C5B",
    ]);
    expect(store.stays[0]).toMatchObject({ breakfast_csv_quantity: 4, guests: 2, import_source: "stayboost_feed" });
    expect(store.status).toMatchObject({ ok: true, created: 1 });

    store.log = [];
    expect(await run(store, feed([feedStay()]))).toMatchObject({ ok: true, unchanged: 1, created: 0 });
    expect(store.log).toEqual([]);
  });

  it("updates a kept tent in place without touching website add-on quantities and removes stale tents", async () => {
    const store = new MemoryStore();
    store.bookings.push({
      id: "g1", booking_number: "TN22TY37QA", sirvoy_booking_no: "TN22TY37QA", guest_name: "Bo", guest_first_name: "Bo",
      email: null, phone: "+46700000000", address: null, country_code: "SE", checkin_date: "2027-07-01", checkout_date: "2027-07-03",
      tent_id: "sjobris", tent_name: "Sjöbrisretreatet", amount: 5000, lang: "sv", language: "sv", reminder_5d_sent_at: null,
      raw: { breakfast_csv_quantity: 4 },
    });
    const legacy = {
      booking_number: "TN22TY37QA", tent_id: "sjobris", checkin_date: "2027-07-01", checkout_date: "2027-07-03",
      adults: 2, children: 0, breakfast_csv_quantity: 4, fikapase_csv_quantity: 0, late_checkout_csv: false,
      dietary: ["vegan"], dietary_note: null, import_source: "sirvoy_booking_content", breakfast_addon_quantity: 2,
    };
    store.stays.push(
      { id: "keep", room_id: "1", ...legacy } as never,
      { id: "stale", room_id: "2", ...legacy, tent_id: "naturkarnan" } as never,
    );
    const summary = await run(store, feed([feedStay({
      id: "s1", reference: "TN22TY37QA", sirvoyReference: "TN22TY37QA", source: "manual",
      unit: { id: "u1", name: "Sjöbrisretreatet", externalRef: "1" }, checkin: "2027-07-01", checkout: "2027-07-04",
      addons: [], payment: { status: "none", method: "none", amount: 5000 },
    })]));
    expect(summary).toMatchObject({ ok: true, updated: 1 });
    expect(store.log).toEqual([
      "updateStay keep ",
      "deleteStay stale",
      "upsertBooking TN22TY37QA",
      "recalculate TN22TY37QA",
    ]);
    expect(store.stays).toHaveLength(1);
    expect(store.stays[0]).toMatchObject({
      id: "keep", checkout_date: "2027-07-04", breakfast_csv_quantity: 4, breakfast_addon_quantity: 2, dietary: ["vegan"],
    });
  });

  it("stops sending a generated guest count after the first refusal", async () => {
    const store = new MemoryStore();
    store.generatedGuests = true;
    const summary = await run(store, feed([
      feedStay(),
      feedStay({ id: "b2", reference: "SB-AAAAAAAAAA", unit: { id: "u1", name: "Sjöbrisretreatet", externalRef: "1" } }),
    ]));
    expect(summary).toMatchObject({ ok: true, created: 2 });
    expect(store.stays.every((stay) => !("guests" in stay))).toBe(true);
  });

  it("keeps going after one booking fails and retries it next time", async () => {
    const store = new MemoryStore();
    store.failInsertFor = "SB-1F2E3D4C5B";
    const body = feed([
      feedStay(),
      feedStay({ id: "b2", reference: "SB-AAAAAAAAAA", unit: { id: "u1", name: "Sjöbrisretreatet", externalRef: "1" } }),
    ]);
    const summary = await run(store, body);
    expect(summary.ok).toBe(false);
    expect(summary.errors).toEqual(["SB-1F2E3D4C5B: insert failed"]);
    expect(summary.created).toBe(1);
    expect(store.bookings.map((row) => row.booking_number)).toEqual(["SB-AAAAAAAAAA"]);

    store.failInsertFor = null;
    expect(await run(store, body)).toMatchObject({ ok: true, created: 1, unchanged: 1 });
  });

  it("releases a cancelled booking and stamps its arrival message", async () => {
    const store = new MemoryStore();
    await run(store, feed([feedStay()]));
    store.log = [];
    const summary = await run(store, feed([feedStay({ status: "cancelled" })]));
    expect(summary).toMatchObject({ ok: true, cancelled: 1 });
    expect(store.log).toEqual([
      "deleteStaysOfBooking SB-1F2E3D4C5B",
      "updateBooking SB-1F2E3D4C5B",
      "recalculate SB-1F2E3D4C5B",
    ]);
    expect(store.stays).toEqual([]);
    expect(store.bookings[0]).toMatchObject({ reminder_5d_sent_at: NOW, raw: { stayboost: { status: "cancelled" } } });
  });

  it("changes nothing when StayBoost is unreachable or answers with an unknown format", async () => {
    const store = new MemoryStore();
    await run(store, feed([feedStay()]));
    store.log = [];
    for (const [body, ok, status] of [
      [{ error: "feed_not_configured" }, false, 503],
      [{ version: 2, bookings: [] }, true, 200],
      [null, true, 200],
    ] as const) {
      const summary = await run(store, body, ok, status);
      expect(summary.ok).toBe(false);
      expect(summary.error).toMatch(/Ingenting ändrades/);
    }
    expect(store.log).toEqual([]);
    expect(store.stays).toHaveLength(1);
    expect(store.status).toMatchObject({ ok: false });
  });

  it("reports synced bookings that disappeared from StayBoost without deleting them", async () => {
    const store = new MemoryStore();
    await run(store, feed([feedStay()]));
    const summary = await run(store, feed([]));
    expect(summary.warnings).toEqual(["Finns inte längre i StayBoost, kontrollera: SB-1F2E3D4C5B"]);
    expect(store.stays).toHaveLength(1);
  });
});
