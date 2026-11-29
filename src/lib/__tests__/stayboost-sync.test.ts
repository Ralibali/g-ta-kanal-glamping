import { describe, expect, it } from "vitest";
import {
  classifyAddon,
  groupFeed,
  IMPORT_SOURCE,
  missingFromFeed,
  parseFeed,
  planGroup,
  tentForUnit,
  type ExistingBooking,
  type ExistingStay,
  type FeedBooking,
} from "../../../supabase/functions/_shared/stayboost-sync";

const NOW = "2026-11-29T02:00:00.000Z";
const units = {
  one: { id: "u1", name: "Sjöbrisretreatet", externalRef: "1" },
  two: { id: "u2", name: "Naturkärnan", externalRef: "2" },
  three: { id: "u3", name: "Lugnets yta", externalRef: "3" },
};

const stay = (patch: Partial<FeedBooking> = {}): FeedBooking => ({
  id: "b1",
  reference: "SB-1F2E3D4C5B",
  sirvoyReference: null,
  source: "direct",
  status: "confirmed",
  unit: units.three,
  checkin: "2027-06-10",
  checkout: "2027-06-12",
  nights: 2,
  guests: 2,
  adults: 2,
  childrenAges: [],
  guest: { name: "Anna Gäst", email: "anna@example.test", phone: "+46701234567", language: "en" },
  payment: { status: "paid", method: "stripe", amount: 4990 },
  addons: [],
  internalNotes: null,
  ...patch,
});

const booking = (patch: Partial<ExistingBooking> = {}): ExistingBooking => ({
  id: "g1",
  booking_number: "TN22TY37QA",
  sirvoy_booking_no: "TN22TY37QA",
  guest_name: "Bo Sirvoy",
  guest_first_name: "Bo",
  email: "bo@example.test",
  phone: "+46700000000",
  address: "Slussvägen 1, 590 00 Ljungsbro",
  country_code: "SE",
  checkin_date: "2027-07-01",
  checkout_date: "2027-07-03",
  tent_id: "sjobris",
  tent_name: "Sjöbrisretreatet",
  amount: 5000,
  lang: "sv",
  language: "sv",
  reminder_5d_sent_at: null,
  raw: { basic_info: { "Guest comment": "Glutenfri frukost" }, breakfast_csv_quantity: 8, children_total: 1 },
  ...patch,
});

const legacyStay = (patch: Partial<ExistingStay> = {}): ExistingStay => ({
  booking_number: "TN22TY37QA",
  room_id: "1",
  tent_id: "sjobris",
  checkin_date: "2027-07-01",
  checkout_date: "2027-07-03",
  adults: 3,
  children: 1,
  breakfast_csv_quantity: 8,
  fikapase_csv_quantity: 1,
  late_checkout_csv: true,
  dietary: ["gluten_free"],
  dietary_note: "Glutenfri frukost",
  import_source: "sirvoy_booking_content",
  ...patch,
});

const migrated = (patch: Partial<FeedBooking> = {}) =>
  stay({
    id: "s1",
    reference: "TN22TY37QA",
    sirvoyReference: "TN22TY37QA",
    source: "manual",
    unit: units.one,
    checkin: "2027-07-01",
    checkout: "2027-07-03",
    adults: 3,
    guests: 3,
    guest: { name: "Bo Sirvoy", email: "bo@example.test", phone: "+46700000000", language: null },
    payment: { status: "none", method: "none", amount: 5000 },
    internalNotes: "Sirvoy TN22TY37QA. Betalning, barn och tillval ska stämmas av mot originalet.",
    ...patch,
  });

const feedJson = (bookings: unknown[]) => ({
  version: 1,
  generatedAt: NOW,
  window: { from: "2026-10-30", to: "2028-01-03" },
  units: Object.values(units),
  bookings,
});

describe("StayBoost feed parsing", () => {
  it("accepts a version 1 feed and rejects anything that could empty operations", () => {
    const parsed = parseFeed(feedJson([{ ...stay(), extra: "ignored" }]));
    expect(parsed?.bookings).toHaveLength(1);
    expect(parsed?.bookings[0]).toMatchObject({ reference: "SB-1F2E3D4C5B", nights: 2, guest: { email: "anna@example.test" } });
    expect(parseFeed(null)).toBeNull();
    expect(parseFeed({ ...feedJson([]), version: 2 })).toBeNull();
    expect(parseFeed(feedJson([{ ...stay(), checkout: "2027-06-09" }]))).toBeNull();
    expect(parseFeed(feedJson([{ ...stay(), reference: "../x" }]))).toBeNull();
    expect(parseFeed(feedJson([{ ...stay(), status: "draft" }]))).toBeNull();
    expect(parseFeed({ ...feedJson([]), window: { from: "x", to: "2028-01-03" } })).toBeNull();
  });

  it("drops malformed add-ons and deliveries instead of guessing quantities", () => {
    const parsed = parseFeed(feedJson([{
      ...stay(),
      addons: [
        { name: "Frukost", quantity: 2, deliveries: [{ date: "2027-06-11", quantity: 2 }, { date: "nope", quantity: 2 }, { date: "2027-06-12", quantity: 0 }] },
        { name: "Badtunna", quantity: 0 },
        { quantity: 1 },
      ],
    }]));
    expect(parsed?.bookings[0].addons).toEqual([
      { addonId: undefined, name: "Frukost", quantity: 2, priceType: undefined, fulfillmentType: undefined, deliveries: [{ date: "2027-06-11", quantity: 2, done: false }] },
    ]);
  });
});

describe("StayBoost booking sync plan", () => {
  it("creates a website booking for a new direct booking with exact breakfast days", () => {
    const plan = planGroup({
      bookingNumber: "SB-1F2E3D4C5B",
      stays: [stay({
        checkout: "2027-06-13",
        nights: 3,
        adults: 1,
        childrenAges: [4],
        guests: 2,
        addons: [
          { name: "Frukost", quantity: 1, priceType: "per_night", fulfillmentType: "each_morning", deliveries: [
            { date: "2027-06-11", quantity: 1 }, { date: "2027-06-12", quantity: 1 }, { date: "2027-06-13", quantity: 1 },
          ] },
          { name: "Fikapåse", quantity: 2, priceType: "per_stay", fulfillmentType: "arrival", deliveries: [{ date: "2027-06-10", quantity: 2 }] },
          { name: "Sen utcheckning", quantity: 1, priceType: "per_stay" },
          { name: "Tidig incheckning", quantity: 1, priceType: "per_stay" },
          { name: "Ved", quantity: 2, priceType: "per_stay" },
        ],
      })],
      existing: null,
      existingStays: [],
      now: NOW,
    });
    expect(plan.kind).toBe("replace");
    if (plan.kind !== "replace") return;
    expect(plan.stays).toHaveLength(1);
    expect(plan.stays[0]).toMatchObject({
      booking_number: "SB-1F2E3D4C5B",
      room_id: "3",
      tent_id: "lugnetsyta",
      adults: 1,
      children: 1,
      guests: 2,
      breakfast: true,
      breakfast_csv_quantity: 3,
      breakfast_addon_quantity: 0,
      fikapase: true,
      fikapase_csv_quantity: 2,
      late_checkout: true,
      late_checkout_csv: true,
      lang: "en",
      import_source: IMPORT_SOURCE,
      dietary: [],
      note: "Tidig incheckning bokad i StayBoost.\nTillval: Ved × 2",
    });
    expect(plan.booking).toMatchObject({
      booking_number: "SB-1F2E3D4C5B",
      sirvoy_booking_no: null,
      guest_first_name: "Anna",
      tent_id: "lugnetsyta",
      tent_name: "Lugnets yta",
      checkin_date: "2027-06-10",
      checkout_date: "2027-06-13",
      nights: 3,
      amount: 4990,
      lang: "en",
      raw: {
        number_of_rooms: 1,
        number_of_guests: 2,
        children_total: 1,
        stayboost: {
          status: "confirmed",
          ids: ["b1"],
          breakfast_schedule: [
            { date: "2027-06-11", quantity: 1 },
            { date: "2027-06-12", quantity: 1 },
            { date: "2027-06-13", quantity: 1 },
          ],
        },
      },
    });
  });

  it("waits for payment and never plans a reservation that is still being paid", () => {
    const plan = planGroup({
      bookingNumber: "SB-1F2E3D4C5B",
      stays: [stay({ payment: { status: "pending", method: "stripe", amount: 4990 } })],
      existing: null,
      existingStays: [],
      now: NOW,
    });
    expect(plan.kind).toBe("waiting_for_payment");
    expect(planGroup({
      bookingNumber: "SB-1F2E3D4C5B",
      stays: [stay({ status: "cancelled", payment: { status: "expired", method: "stripe", amount: 4990 } })],
      existing: null,
      existingStays: [],
      now: NOW,
    }).kind).toBe("unchanged");
  });

  it("is idempotent once a group has been written", () => {
    const first = planGroup({ bookingNumber: "SB-1F2E3D4C5B", stays: [stay()], existing: null, existingStays: [], now: NOW });
    if (first.kind !== "replace") throw new Error(first.kind);
    const stored = booking({ booking_number: "SB-1F2E3D4C5B", raw: first.booking.raw });
    expect(planGroup({ bookingNumber: "SB-1F2E3D4C5B", stays: [stay()], existing: stored, existingStays: [], now: NOW }).kind).toBe("unchanged");
    const changed = planGroup({
      bookingNumber: "SB-1F2E3D4C5B",
      stays: [stay({ guest: { ...stay().guest, phone: "+46709999999" } })],
      existing: stored,
      existingStays: [],
      now: NOW,
    });
    expect(changed.kind).toBe("replace");
  });

  it("releases the tents of a cancelled booking and stops its arrival message", () => {
    const plan = planGroup({
      bookingNumber: "TN22TY37QA",
      stays: [migrated({ status: "cancelled" })],
      existing: booking(),
      existingStays: [legacyStay()],
      now: NOW,
    });
    expect(plan).toMatchObject({
      kind: "cancel",
      stampReminder: true,
      raw: { number_of_rooms: 0, number_of_guests: 0, children_total: 0, stayboost: { status: "cancelled" }, basic_info: { "Guest comment": "Glutenfri frukost" } },
    });
    const sent = planGroup({
      bookingNumber: "TN22TY37QA",
      stays: [migrated({ status: "cancelled" })],
      existing: booking({ reminder_5d_sent_at: "2027-06-26T07:00:00Z" }),
      existingStays: [],
      now: NOW,
    });
    expect(sent).toMatchObject({ kind: "cancel", stampReminder: false });
  });

  it("keeps an unchanged migrated Sirvoy booking exactly as imported", () => {
    const plan = planGroup({
      bookingNumber: "TN22TY37QA",
      stays: [migrated({ guest: { name: "Bo Sirvoy", email: "bo@example.test", phone: "+46701112233", language: null } })],
      existing: booking(),
      existingStays: [legacyStay()],
      now: NOW,
    });
    expect(plan).toMatchObject({
      kind: "link_legacy",
      contact: { phone: "+46701112233" },
      raw: {
        breakfast_csv_quantity: 8,
        sirvoy_extras: { breakfast: 8, fika: 1, late_checkout: true, children: 1 },
        stayboost: { status: "confirmed", reference: "TN22TY37QA" },
      },
    });
    if (plan.kind === "link_legacy") expect(plan.contact).toEqual({ phone: "+46701112233" });
  });

  it("moves a migrated booking to new dates without losing its Sirvoy extras or dietary choice", () => {
    const moved = migrated({ checkin: "2027-07-02", checkout: "2027-07-04" });
    const plan = planGroup({ bookingNumber: "TN22TY37QA", stays: [moved], existing: booking(), existingStays: [legacyStay()], now: NOW });
    expect(plan.kind).toBe("replace");
    if (plan.kind !== "replace") return;
    expect(plan.stays[0]).toMatchObject({
      tent_id: "sjobris",
      room_id: "1",
      checkin_date: "2027-07-02",
      adults: 3,
      children: 1,
      guests: 4,
      breakfast_csv_quantity: 8,
      fikapase_csv_quantity: 1,
      late_checkout_csv: true,
      dietary: ["gluten_free"],
      dietary_note: "Glutenfri frukost",
      lang: "sv",
    });
    expect(plan.booking).toMatchObject({
      sirvoy_booking_no: "TN22TY37QA",
      address: "Slussvägen 1, 590 00 Ljungsbro",
      country_code: "SE",
      raw: { sirvoy_extras: { breakfast: 8, fika: 1, late_checkout: true, children: 1 }, stayboost: { breakfast_schedule: [] } },
    });
    expect(plan.warnings[0]).toMatch(/kontrollera frukost, fikapåse, sen utcheckning, barn/);

    // A later change still keeps the Sirvoy extras although the rows are now the sync's own.
    const rewritten = plan.stays.map((row) => ({ ...row, import_source: IMPORT_SOURCE }));
    const again = planGroup({
      bookingNumber: "TN22TY37QA",
      stays: [{ ...moved, guest: { ...moved.guest, phone: "+46701112233" } }],
      existing: booking({ raw: plan.booking.raw }),
      existingStays: rewritten,
      now: NOW,
    });
    expect(again.kind).toBe("replace");
    if (again.kind === "replace") {
      expect(again.stays[0]).toMatchObject({ breakfast_csv_quantity: 8, children: 1, phone: "+46701112233" });
      expect(again.warnings).toEqual([]);
    }
  });

  it("lets StayBoost add-ons replace only the same kind of Sirvoy extra", () => {
    const plan = planGroup({
      bookingNumber: "TN22TY37QA",
      stays: [migrated({ addons: [{ name: "Frukost", quantity: 3, priceType: "per_night", fulfillmentType: "each_morning" }] })],
      existing: booking(),
      existingStays: [legacyStay()],
      now: NOW,
    });
    expect(plan.kind).toBe("replace");
    if (plan.kind === "replace")
      expect(plan.stays[0]).toMatchObject({ breakfast_csv_quantity: 6, fikapase_csv_quantity: 1, late_checkout_csv: true });
  });

  it("keeps every tent of one Sirvoy booking together with extras on the first tent", () => {
    const groups = groupFeed(parseFeed(feedJson([
      migrated({ id: "s2", unit: units.two, adults: 2, guests: 2 }),
      migrated({ id: "s1", reference: "tn22ty37qa" }),
    ]))!);
    expect([...groups.keys()]).toEqual(["TN22TY37QA"]);
    const plan = planGroup({ bookingNumber: "TN22TY37QA", stays: groups.get("TN22TY37QA")!, existing: booking(), existingStays: [legacyStay()], now: NOW });
    expect(plan.kind).toBe("replace");
    if (plan.kind !== "replace") return;
    expect(plan.stays.map((row) => [row.tent_id, row.children, row.breakfast_csv_quantity])).toEqual([
      ["sjobris", 1, 8],
      ["naturkarnan", 0, 0],
    ]);
    expect(plan.booking.raw).toMatchObject({ number_of_rooms: 2, number_of_guests: 6, children_total: 1 });
  });

  it("refuses to guess a tent for an unknown unit", () => {
    const plan = planGroup({
      bookingNumber: "SB-1F2E3D4C5B",
      stays: [stay({ unit: { id: "u9", name: "Stuga", externalRef: null } })],
      existing: null,
      existingStays: [],
      now: NOW,
    });
    expect(plan).toEqual({ kind: "skipped", bookingNumber: "SB-1F2E3D4C5B", reason: "okänt tält: Stuga" });
    expect(tentForUnit(units.two)).toBe("naturkarnan");
    expect(tentForUnit({ id: "x", name: "Lugnets Yta (par)", externalRef: null })).toBe("lugnetsyta");
  });

  it("classifies add-ons in Swedish, English and German", () => {
    expect(["Frukost", "Breakfast", "Frühstück"].map(classifyAddon)).toEqual(["breakfast", "breakfast", "breakfast"]);
    expect(classifyAddon("Fikapåse")).toBe("fika");
    expect(classifyAddon("Fika & frukostkorg")).toBe("fika");
    expect(["Sen utcheckning", "Late check-out"].map(classifyAddon)).toEqual(["late_checkout", "late_checkout"]);
    expect(["Tidig incheckning", "Early check-in"].map(classifyAddon)).toEqual(["early_checkin", "early_checkin"]);
    expect(classifyAddon("Badtunna")).toBe("other");
  });

  it("reports previously synced bookings that disappeared without cancelling them", () => {
    const feed = parseFeed(feedJson([stay()]))!;
    expect(missingFromFeed(feed, [
      { booking_number: "SB-1F2E3D4C5B", checkin_date: "2027-06-10", raw: { stayboost: { status: "confirmed" } } },
      { booking_number: "SB-AAAAAAAAAA", checkin_date: "2027-06-20", raw: { stayboost: { status: "confirmed" } } },
      { booking_number: "SB-BBBBBBBBBB", checkin_date: "2027-06-20", raw: { stayboost: { status: "cancelled" } } },
      { booking_number: "SB-CCCCCCCCCC", checkin_date: "2029-06-20", raw: { stayboost: { status: "confirmed" } } },
      { booking_number: "OLD1", checkin_date: "2027-06-20", raw: null },
    ])).toEqual(["SB-AAAAAAAAAA"]);
  });
});

describe("Sirvoy bookings first seen through StayBoost", () => {
  it("reads children, breakfast, fika and late checkout from StayBoost's import notes", () => {
    const note = [
      "Sirvoy ZX99. Betalning, barn och tillval ska stämmas av mot originalet.",
      "Glutenfri",
      "Frukost × 4",
      "Fikapåse × 1",
      "Barn 3-12 år × 2",
      "Sen utcheckning × 1",
    ].join("\n");
    const twoTents = [
      migrated({ id: "z1", reference: "ZX99", sirvoyReference: "ZX99", internalNotes: note, adults: 2, guests: 2 }),
      migrated({ id: "z2", reference: "ZX99", sirvoyReference: "ZX99", internalNotes: note, unit: units.two, adults: 2, guests: 2 }),
    ];
    const plan = planGroup({ bookingNumber: "ZX99", stays: twoTents, existing: null, existingStays: [], now: NOW });
    expect(plan.kind).toBe("replace");
    if (plan.kind !== "replace") return;
    expect(plan.stays.map((row) => [row.tent_id, row.children, row.breakfast_csv_quantity, row.fikapase_csv_quantity, row.late_checkout_csv]))
      .toEqual([["sjobris", 2, 4, 1, true], ["naturkarnan", 0, 0, 0, true]]);
    expect(plan.booking.raw).toMatchObject({ sirvoy_extras: { breakfast: 4, fika: 1, late_checkout: true, children: 2 } });
    expect(plan.warnings).toEqual([]);
  });

  it("does not read extras from notes of a booking made in StayBoost", () => {
    const plan = planGroup({
      bookingNumber: "SB-1F2E3D4C5B",
      stays: [stay({ internalNotes: "Frukost × 4" })],
      existing: null,
      existingStays: [],
      now: NOW,
    });
    if (plan.kind !== "replace") throw new Error(plan.kind);
    expect(plan.stays[0].breakfast_csv_quantity).toBe(0);
  });
});
