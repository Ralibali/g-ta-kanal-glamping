// Turns StayBoost's operations feed into the `bookings` and `tent_stays` rows that
// the cleaning, breakfast and arrival tools already use. It follows the same
// semantics as the former Sirvoy CSV import: booking-system quantities live in the
// *_csv_* columns on the first tent, web add-on orders stay separate, and guests'
// dietary choices from the website are never overwritten.
//
// Pure module: no network or database access, shared by the Edge Function and tests.

export const SYNC_VERSION = 1;
export const IMPORT_SOURCE = "stayboost_feed";

export type FeedDelivery = { date: string; quantity: number; done?: boolean };
export type FeedAddon = {
  addonId?: string;
  name: string;
  quantity: number;
  priceType?: string;
  fulfillmentType?: string;
  deliveries?: FeedDelivery[];
};
export type FeedBooking = {
  id: string;
  reference: string;
  sirvoyReference: string | null;
  source: string;
  status: "confirmed" | "cancelled";
  unit: { id: string; name: string; externalRef: string | null } | null;
  checkin: string;
  checkout: string;
  nights: number;
  guests: number;
  adults: number;
  childrenAges: number[];
  guest: { name: string | null; email: string | null; phone: string | null; language: string | null };
  payment: { status: string; method: string; amount: number | null };
  addons: FeedAddon[];
  internalNotes: string | null;
};
export type Feed = {
  version: number;
  generatedAt: string;
  window: { from: string; to: string };
  bookings: FeedBooking[];
};

export type ExistingBooking = {
  id: string;
  booking_number: string;
  sirvoy_booking_no: string | null;
  guest_name: string | null;
  guest_first_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  country_code: string | null;
  checkin_date: string | null;
  checkout_date: string | null;
  tent_id: string | null;
  tent_name: string | null;
  amount: number | null;
  lang: string | null;
  language: string | null;
  reminder_5d_sent_at: string | null;
  raw: Record<string, unknown> | null;
};
export type ExistingStay = {
  booking_number: string;
  room_id: string | null;
  tent_id: string;
  checkin_date: string;
  checkout_date: string;
  adults: number | null;
  children: number | null;
  breakfast_csv_quantity: number | null;
  fikapase_csv_quantity: number | null;
  late_checkout_csv: boolean | null;
  dietary: string[] | null;
  dietary_note: string | null;
  import_source: string | null;
};

export type StayRow = {
  booking_number: string;
  room_id: string | null;
  tent_id: string;
  checkin_date: string;
  checkout_date: string;
  adults: number;
  children: number;
  guests: number;
  breakfast: boolean;
  fikapase: boolean;
  late_checkout: boolean;
  late_checkout_csv: boolean;
  breakfast_csv_quantity: number;
  breakfast_addon_quantity: number;
  fikapase_csv_quantity: number;
  fikapase_addon_quantity: number;
  guest_name: string | null;
  phone: string | null;
  email: string | null;
  lang: string;
  note: string | null;
  dietary: string[];
  dietary_note: string | null;
  raw: Record<string, unknown>;
  import_source: string;
  imported_at: string;
};
export type BookingRow = {
  booking_number: string;
  sirvoy_booking_no: string | null;
  guest_name: string | null;
  guest_first_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  country_code: string | null;
  checkin_date: string;
  checkout_date: string;
  tent_id: string;
  tent_name: string;
  amount: number | null;
  lang: string;
  language: string;
  nights: number;
  raw: Record<string, unknown>;
  updated_at: string;
};

export type GroupPlan =
  | { kind: "unchanged"; bookingNumber: string }
  | { kind: "waiting_for_payment"; bookingNumber: string }
  | { kind: "skipped"; bookingNumber: string; reason: string }
  | { kind: "cancel"; bookingNumber: string; raw: Record<string, unknown>; stampReminder: boolean }
  | {
      kind: "link_legacy";
      bookingNumber: string;
      raw: Record<string, unknown>;
      contact: { guest_name?: string; email?: string; phone?: string };
    }
  | { kind: "replace"; bookingNumber: string; booking: BookingRow; stays: StayRow[]; warnings: string[] };

export const TENTS = {
  sjobris: { name: "Sjöbrisretreatet", room: "1" },
  naturkarnan: { name: "Naturkärnan", room: "2" },
  lugnetsyta: { name: "Lugnets yta", room: "3" },
} as const;
export type TentId = keyof typeof TENTS;
const TENT_BY_ROOM: Record<string, TentId> = { "1": "sjobris", "2": "naturkarnan", "3": "lugnetsyta" };
const LANGUAGES = new Set(["sv", "da", "en", "no", "de", "nl", "fr"]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The website's tent for a StayBoost unit: Sirvoy's Room ID first, then the unit's name. */
export function tentForUnit(unit: FeedBooking["unit"]): TentId | null {
  if (!unit) return null;
  const byRoom = TENT_BY_ROOM[(unit.externalRef ?? "").trim()];
  if (byRoom) return byRoom;
  const name = unit.name.toLowerCase();
  if (name.includes("sjö") || name.includes("sjo") || name.includes("bris")) return "sjobris";
  if (name.includes("natur") || name.includes("kärn") || name.includes("karn")) return "naturkarnan";
  if (name.includes("lugn")) return "lugnetsyta";
  return null;
}

export type AddonKind = "breakfast" | "fika" | "late_checkout" | "early_checkin" | "other";
export function classifyAddon(name: string): AddonKind {
  const text = name.toLowerCase();
  if (/fika/.test(text)) return "fika";
  if (/frukost|breakfast|frühstück|fruhstuck/.test(text)) return "breakfast";
  if (/sen\s*utcheck|late\s*check-?\s*out|spät\w*\s*check-?\s*out/.test(text)) return "late_checkout";
  if (/tidig\s*incheck|early\s*check-?\s*in|früh\w*\s*check-?\s*in/.test(text)) return "early_checkin";
  return "other";
}

/** Operationally booked: confirmed and not waiting for (or failed) payment. */
export function isActive(booking: FeedBooking): boolean {
  return booking.status === "confirmed" && !["pending", "expired"].includes(booking.payment.status);
}

export function normalizeReference(reference: string): string {
  return reference.trim().toUpperCase();
}

function validDate(value: unknown): value is string {
  return typeof value === "string" && ISO_DATE.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Rejects anything that is not a version 1 feed, so a broken response never empties operations. */
export function parseFeed(value: unknown): Feed | null {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.bookings)) return null;
  const window = value.window;
  if (!isRecord(window) || !validDate(window.from) || !validDate(window.to)) return null;
  const bookings: FeedBooking[] = [];
  for (const item of value.bookings) {
    if (!isRecord(item)) return null;
    const { id, reference, status, checkin, checkout, payment, guest } = item;
    if (typeof id !== "string" || typeof reference !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(reference))
      return null;
    if (status !== "confirmed" && status !== "cancelled") return null;
    if (!validDate(checkin) || !validDate(checkout) || checkout <= checkin) return null;
    if (!isRecord(payment) || typeof payment.status !== "string") return null;
    const unit = isRecord(item.unit) && typeof item.unit.id === "string" && typeof item.unit.name === "string"
      ? { id: item.unit.id, name: item.unit.name, externalRef: typeof item.unit.externalRef === "string" ? item.unit.externalRef : null }
      : null;
    const addons = Array.isArray(item.addons)
      ? item.addons.filter(isRecord).flatMap((addon): FeedAddon[] => {
          const quantity = Number(addon.quantity);
          if (typeof addon.name !== "string" || !Number.isInteger(quantity) || quantity < 1) return [];
          const deliveries = Array.isArray(addon.deliveries)
            ? addon.deliveries.filter(isRecord).flatMap((delivery): FeedDelivery[] => {
                const amount = Number(delivery.quantity);
                return validDate(delivery.date) && Number.isInteger(amount) && amount > 0
                  ? [{ date: delivery.date, quantity: amount, done: delivery.done === true }]
                  : [];
              })
            : [];
          return [{
            addonId: typeof addon.addonId === "string" ? addon.addonId : undefined,
            name: addon.name,
            quantity,
            priceType: typeof addon.priceType === "string" ? addon.priceType : undefined,
            fulfillmentType: typeof addon.fulfillmentType === "string" ? addon.fulfillmentType : undefined,
            deliveries,
          }];
        })
      : [];
    const guestRecord = isRecord(guest) ? guest : {};
    const str = (field: unknown) => (typeof field === "string" && field.trim() ? field.trim() : null);
    const childrenAges = Array.isArray(item.childrenAges)
      ? item.childrenAges.filter((age): age is number => Number.isInteger(age) && (age as number) >= 0 && (age as number) < 18)
      : [];
    const adults = Number.isInteger(item.adults) && (item.adults as number) > 0 ? (item.adults as number) : 1;
    bookings.push({
      id,
      reference,
      sirvoyReference: str(item.sirvoyReference),
      source: str(item.source) ?? "unknown",
      status,
      unit,
      checkin,
      checkout,
      nights: nightsBetween(checkin, checkout),
      guests: Math.max(adults + childrenAges.length, Number.isInteger(item.guests) ? (item.guests as number) : 0),
      adults,
      childrenAges,
      guest: {
        name: str(guestRecord.name),
        email: str(guestRecord.email)?.toLowerCase() ?? null,
        phone: str(guestRecord.phone),
        language: str(guestRecord.language),
      },
      payment: {
        status: payment.status,
        method: typeof payment.method === "string" ? payment.method : "none",
        amount: Number.isSafeInteger(payment.amount) ? (payment.amount as number) : null,
      },
      addons,
      internalNotes: str(item.internalNotes),
    });
  }
  return {
    version: 1,
    generatedAt: typeof value.generatedAt === "string" ? value.generatedAt : "",
    window: { from: window.from, to: window.to },
    bookings,
  };
}

export function nightsBetween(checkin: string, checkout: string): number {
  const start = Date.parse(`${checkin}T12:00:00Z`);
  const end = Date.parse(`${checkout}T12:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 86_400_000);
}

function addonTotal(addon: FeedAddon, nights: number): number {
  if (addon.deliveries?.length) return addon.deliveries.reduce((sum, delivery) => sum + delivery.quantity, 0);
  return addon.priceType === "per_night" ? addon.quantity * Math.max(1, nights) : addon.quantity;
}

function addonDays(addon: FeedAddon, booking: FeedBooking): FeedDelivery[] {
  if (addon.deliveries?.length) return addon.deliveries;
  if (addon.fulfillmentType === "each_morning" || addon.priceType === "per_night") {
    return Array.from({ length: booking.nights }, (_, index) => {
      const date = new Date(`${booking.checkin}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() + index + 1);
      return { date: date.toISOString().slice(0, 10), quantity: addon.quantity };
    });
  }
  return [];
}

function language(value: string | null | undefined): string | null {
  const lang = (value ?? "").toLowerCase().slice(0, 2);
  if (lang === "nb" || lang === "nn") return "no";
  return LANGUAGES.has(lang) ? lang : null;
}

/** Deterministic text so an unchanged group is not rewritten on every run. */
export function groupFingerprint(stays: FeedBooking[]): string {
  const normalized = [...stays]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((stay) => ({
      id: stay.id,
      status: stay.status,
      payment: stay.payment.status,
      unit: stay.unit?.id ?? null,
      room: stay.unit?.externalRef ?? null,
      checkin: stay.checkin,
      checkout: stay.checkout,
      adults: stay.adults,
      children: [...stay.childrenAges].sort((a, b) => a - b),
      guest: stay.guest,
      amount: stay.payment.amount,
      addons: [...stay.addons]
        .map((addon) => ({
          name: addon.name,
          quantity: addon.quantity,
          deliveries: (addon.deliveries ?? []).map((delivery) => [delivery.date, delivery.quantity]),
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      notes: stay.internalNotes,
    }));
  return `v${SYNC_VERSION}:${JSON.stringify(normalized)}`;
}

/** Groups the feed by booking number; stays of one Sirvoy booking share it. */
export function groupFeed(feed: Feed): Map<string, FeedBooking[]> {
  const groups = new Map<string, FeedBooking[]>();
  for (const booking of feed.bookings) {
    const key = normalizeReference(booking.reference);
    groups.set(key, [...(groups.get(key) ?? []), booking]);
  }
  return groups;
}

function stayKey(stay: { tent_id: string; checkin_date: string; checkout_date: string }) {
  return `${stay.tent_id}|${stay.checkin_date}|${stay.checkout_date}`;
}

function sameStays(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((value, index) => value === right[index]);
}

export function planGroup(args: {
  bookingNumber: string;
  stays: FeedBooking[];
  existing: ExistingBooking | null;
  existingStays: ExistingStay[];
  now: string;
}): GroupPlan {
  const { bookingNumber, stays, existing, existingStays, now } = args;
  const fingerprint = groupFingerprint(stays);
  const previous = isRecord(existing?.raw?.stayboost) ? (existing!.raw!.stayboost as Record<string, unknown>) : null;
  if (previous?.fingerprint === fingerprint) return { kind: "unchanged", bookingNumber };

  const linkInfo = (status: string) => ({
    reference: bookingNumber,
    ids: stays.map((stay) => stay.id).sort(),
    source: stays[0]?.source ?? null,
    status,
    payment: [...new Set(stays.map((stay) => stay.payment.status))].sort(),
    fingerprint,
    synced_at: now,
    sync_version: SYNC_VERSION,
  });

  const active = stays.filter(isActive).sort((a, b) =>
    a.checkin.localeCompare(b.checkin) ||
    (a.unit?.externalRef ?? "").localeCompare(b.unit?.externalRef ?? "") ||
    a.id.localeCompare(b.id),
  );

  if (active.length === 0) {
    if (stays.some((stay) => stay.status === "confirmed")) {
      // Payment still pending: plan nothing yet and leave any earlier data untouched.
      return { kind: "waiting_for_payment", bookingNumber };
    }
    if (!existing) return { kind: "unchanged", bookingNumber };
    return {
      kind: "cancel",
      bookingNumber,
      stampReminder: !existing.reminder_5d_sent_at,
      raw: {
        ...(existing.raw ?? {}),
        number_of_rooms: 0,
        number_of_guests: 0,
        children_total: 0,
        stayboost: linkInfo("cancelled"),
      },
    };
  }

  const mapped = active.map((stay) => ({ stay, tent: tentForUnit(stay.unit) }));
  const unmapped = mapped.filter((entry) => !entry.tent);
  if (unmapped.length) {
    return {
      kind: "skipped",
      bookingNumber,
      reason: `okänt tält: ${unmapped.map((entry) => entry.stay.unit?.name ?? "saknas").join(", ")}`,
    };
  }

  const desiredKeys = mapped.map((entry) => `${entry.tent}|${entry.stay.checkin}|${entry.stay.checkout}`);
  // Stays written by the earlier Sirvoy import (or by hand) rather than by this sync.
  const legacy = existingStays.length > 0 && existingStays.every((stay) => stay.import_source !== IMPORT_SOURCE);
  const hasFeedAddons = active.some((stay) => stay.addons.length > 0);
  if (legacy && !hasFeedAddons && sameStays(existingStays.map(stayKey), desiredKeys)) {
    // Migrated Sirvoy booking with the same tents and dates: keep the richer
    // Sirvoy data (children, breakfast, fika, notes) exactly as imported and
    // only take over contact details that were corrected in StayBoost.
    const contact: { guest_name?: string; email?: string; phone?: string } = {};
    if (active[0].guest.name && active[0].guest.name !== existing?.guest_name) contact.guest_name = active[0].guest.name;
    if (active[0].guest.email && active[0].guest.email !== existing?.email) contact.email = active[0].guest.email;
    if (active[0].guest.phone && active[0].guest.phone !== existing?.phone) contact.phone = active[0].guest.phone;
    const extras = sirvoyExtras(existing, existingStays);
    return {
      kind: "link_legacy",
      bookingNumber,
      contact,
      raw: {
        ...(existing?.raw ?? {}),
        ...(extras ? { sirvoy_extras: extras } : {}),
        stayboost: linkInfo("confirmed"),
      },
    };
  }

  const warnings: string[] = [];
  const primary = active[0];
  const guestName = primary.guest.name ?? existing?.guest_name ?? null;
  const email = primary.guest.email ?? existing?.email ?? null;
  const phone = primary.guest.phone ?? existing?.phone ?? null;
  const lang = language(primary.guest.language) ?? language(existing?.language ?? existing?.lang) ?? "sv";

  // Booking-level extras from StayBoost, kept on the first tent like the CSV import did.
  let breakfast = 0;
  let fika = 0;
  let lateCheckout = false;
  let earlyCheckin = false;
  const booked = new Set<AddonKind>();
  const schedule = new Map<string, number>();
  const otherAddons: string[] = [];
  for (const stay of active) {
    for (const addon of stay.addons) {
      const kind = classifyAddon(addon.name);
      booked.add(kind);
      if (kind === "breakfast") {
        breakfast += addonTotal(addon, stay.nights);
        for (const day of addonDays(addon, stay)) schedule.set(day.date, (schedule.get(day.date) ?? 0) + day.quantity);
      } else if (kind === "fika") fika += addonTotal(addon, stay.nights);
      else if (kind === "late_checkout") lateCheckout = true;
      else if (kind === "early_checkin") earlyCheckin = true;
      else otherAddons.push(`${addon.name} × ${addon.quantity}`);
    }
  }

  // A migrated Sirvoy booking keeps the extras from the Sirvoy import for every
  // kind that StayBoost does not list itself. They are stored once and survive
  // later syncs, because StayBoost's import kept them only as notes.
  const fromSirvoy = primary.sirvoyReference
    ? (sirvoyExtras(existing, existingStays) ?? extrasFromSirvoyNotes(primary.internalNotes))
    : null;
  const feedChildren = active.reduce((sum, stay) => sum + stay.childrenAges.length, 0);
  let children = feedChildren;
  if (fromSirvoy) {
    const carried: string[] = [];
    if (!booked.has("breakfast") && fromSirvoy.breakfast > 0) {
      breakfast = fromSirvoy.breakfast;
      carried.push("frukost");
    }
    if (!booked.has("fika") && fromSirvoy.fika > 0) {
      fika = fromSirvoy.fika;
      carried.push("fikapåse");
    }
    if (!booked.has("late_checkout") && fromSirvoy.late_checkout) {
      lateCheckout = true;
      carried.push("sen utcheckning");
    }
    if (children === 0 && fromSirvoy.children > 0) {
      children = fromSirvoy.children;
      carried.push("barn");
    }
    if (carried.length && legacy)
      warnings.push(`${bookingNumber}: tält eller datum ändrades i StayBoost — kontrollera ${carried.join(", ")} från Sirvoy.`);
  }

  const dietaryByTent = new Map<string, { dietary: string[]; note: string | null }>();
  const dietaryAll = new Set<string>();
  const dietaryNotes: string[] = [];
  for (const stay of existingStays) {
    const dietary = (stay.dietary ?? []).filter((item): item is string => typeof item === "string");
    const note = stay.dietary_note?.trim() || null;
    if (!dietary.length && !note) continue;
    dietaryByTent.set(stay.tent_id, { dietary, note });
    dietary.forEach((item) => dietaryAll.add(item));
    if (note && !dietaryNotes.includes(note)) dietaryNotes.push(note);
  }

  const noteLines = [
    earlyCheckin ? "Tidig incheckning bokad i StayBoost." : null,
    otherAddons.length ? `Tillval: ${otherAddons.join(", ")}` : null,
    ...active.map((stay) => stay.internalNotes),
  ].filter((line, index, lines): line is string => Boolean(line) && lines.indexOf(line) === index);

  const rows: StayRow[] = mapped.map(({ stay, tent }, index) => {
    const tentId = tent as TentId;
    // Sirvoy has no room allocation for children: like the import, use the first tent.
    const stayChildren = feedChildren > 0 ? stay.childrenAges.length : index === 0 ? children : 0;
    const saved = dietaryByTent.get(tentId) ?? (index === 0 && dietaryAll.size
      ? { dietary: [...dietaryAll], note: dietaryNotes.join("\n") || null }
      : null);
    const first = index === 0;
    return {
      booking_number: bookingNumber,
      room_id: stay.unit?.externalRef?.trim() || TENTS[tentId].room,
      tent_id: tentId,
      checkin_date: stay.checkin,
      checkout_date: stay.checkout,
      adults: stay.adults,
      children: stayChildren,
      guests: stay.adults + stayChildren,
      breakfast: first && breakfast > 0,
      fikapase: first && fika > 0,
      late_checkout: lateCheckout,
      late_checkout_csv: lateCheckout,
      breakfast_csv_quantity: first ? breakfast : 0,
      breakfast_addon_quantity: 0,
      fikapase_csv_quantity: first ? fika : 0,
      fikapase_addon_quantity: 0,
      guest_name: stay.guest.name ?? guestName,
      phone: stay.guest.phone ?? phone,
      email: stay.guest.email ?? email,
      lang,
      note: noteLines.join("\n") || null,
      dietary: saved?.dietary ?? [],
      dietary_note: saved?.note ?? null,
      raw: {
        stayboost_id: stay.id,
        source: stay.source,
        unit: stay.unit,
        children_ages: stay.childrenAges,
        payment: stay.payment.status,
        addons: stay.addons,
      },
      import_source: IMPORT_SOURCE,
      imported_at: now,
    };
  });

  const checkin = active.reduce((min, stay) => (stay.checkin < min ? stay.checkin : min), active[0].checkin);
  const checkout = active.reduce((max, stay) => (stay.checkout > max ? stay.checkout : max), active[0].checkout);
  const amounts = active.map((stay) => stay.payment.amount).filter((amount): amount is number => amount !== null);
  const primaryTent = rows[0].tent_id as TentId;
  const guestsTotal = rows.reduce((sum, row) => sum + row.guests, 0);
  const childrenTotal = rows.reduce((sum, row) => sum + row.children, 0);

  return {
    kind: "replace",
    bookingNumber,
    warnings,
    stays: rows,
    booking: {
      booking_number: bookingNumber,
      sirvoy_booking_no: existing?.sirvoy_booking_no ?? (primary.sirvoyReference ? bookingNumber : null),
      guest_name: guestName,
      guest_first_name: guestName?.split(/\s+/)[0] ?? existing?.guest_first_name ?? null,
      email,
      phone,
      address: existing?.address ?? null,
      country_code: existing?.country_code ?? null,
      checkin_date: checkin,
      checkout_date: checkout,
      tent_id: primaryTent,
      tent_name: TENTS[primaryTent].name,
      amount: amounts.length ? amounts.reduce((sum, amount) => sum + amount, 0) : (existing?.amount ?? null),
      lang,
      language: lang,
      nights: nightsBetween(checkin, checkout),
      raw: {
        ...(existing?.raw ?? {}),
        ...(fromSirvoy ? { sirvoy_extras: fromSirvoy } : {}),
        number_of_rooms: rows.length,
        number_of_guests: guestsTotal,
        children_total: childrenTotal,
        stayboost: {
          ...linkInfo("confirmed"),
          breakfast_schedule: [...schedule.entries()]
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, quantity]) => ({ date, quantity })),
        },
      },
      updated_at: now,
    },
  };
}

export type SirvoyExtras = { breakfast: number; fika: number; late_checkout: boolean; children: number };

/**
 * Extras that the former Sirvoy import recorded for a booking. Read from the
 * snapshot this sync stores, otherwise from the booking-level totals the import
 * kept in `raw` (the import put them on the first tent only), and lastly from the
 * imported tent rows.
 */
export function sirvoyExtras(existing: ExistingBooking | null, existingStays: ExistingStay[]): SirvoyExtras | null {
  const stored = existing?.raw?.sirvoy_extras;
  if (isRecord(stored)) {
    return {
      breakfast: Math.max(0, Number(stored.breakfast) || 0),
      fika: Math.max(0, Number(stored.fika) || 0),
      late_checkout: stored.late_checkout === true,
      children: Math.max(0, Number(stored.children) || 0),
    };
  }
  const raw = existing?.raw ?? {};
  const imported = existingStays.filter((stay) => stay.import_source !== IMPORT_SOURCE);
  const total = (value: unknown, field: "breakfast_csv_quantity" | "fikapase_csv_quantity" | "children") =>
    value != null
      ? Math.max(0, Number(value) || 0)
      : imported.reduce((sum, stay) => sum + Math.max(0, Number(stay[field]) || 0), 0);
  if (!imported.length && raw.breakfast_csv_quantity == null && raw.fikapase_csv_quantity == null && raw.children_total == null)
    return null;
  const content = Array.isArray(raw.booking_content) ? raw.booking_content : [];
  return {
    breakfast: total(raw.breakfast_csv_quantity, "breakfast_csv_quantity"),
    fika: total(raw.fikapase_csv_quantity, "fikapase_csv_quantity"),
    late_checkout:
      imported.some((stay) => stay.late_checkout_csv === true) ||
      content.some((row) => isRecord(row) && Object.values(row).some((value) => typeof value === "string" && /sen utcheck/i.test(value))),
    children: total(raw.children_total, "children"),
  };
}

/**
 * StayBoost's Sirvoy import keeps each Sirvoy "Extras" row as an internal note
 * line `<Specification> × <Units>` and repeats the booking's lines on every tent.
 * Read one tent's note with the same keywords as the former CSV import, for
 * Sirvoy bookings the website never imported itself.
 */
export function extrasFromSirvoyNotes(note: string | null): SirvoyExtras | null {
  const extras: SirvoyExtras = { breakfast: 0, fika: 0, late_checkout: false, children: 0 };
  let found = false;
  for (const line of (note ?? "").split(/\r?\n/)) {
    const match = /^(.+?)\s+×\s+(\d{1,3})\s*$/.exec(line.trim());
    if (!match) continue;
    const specification = match[1].toLowerCase();
    const units = Math.max(1, Number(match[2]));
    if (specification.includes("barn")) {
      extras.children += units;
      found = true;
    }
    if (specification.includes("fikapåse") || specification.includes("fikapase")) {
      extras.fika += units;
      found = true;
    } else if (specification.includes("frukost")) {
      extras.breakfast += units;
      found = true;
    }
    if (specification.includes("sen utcheck")) {
      extras.late_checkout = true;
      found = true;
    }
  }
  return found ? extras : null;
}

/** Previously synced StayBoost bookings that the feed no longer contains. */
export function missingFromFeed(
  feed: Feed,
  synced: { booking_number: string; checkin_date: string | null; raw: Record<string, unknown> | null }[],
): string[] {
  const present = new Set(feed.bookings.map((booking) => normalizeReference(booking.reference)));
  return synced
    .filter((booking) => {
      const link = isRecord(booking.raw?.stayboost) ? booking.raw!.stayboost as Record<string, unknown> : null;
      return link?.status === "confirmed" &&
        !!booking.checkin_date &&
        booking.checkin_date >= feed.window.from &&
        booking.checkin_date < feed.window.to &&
        !present.has(booking.booking_number);
    })
    .map((booking) => booking.booking_number)
    .sort();
}
