import { TENT_BY_ID } from "@/cleaning/config";
import { stayboostBookingAdminUrl } from "@/lib/booking-provider";

/** One tent stay as the admin overview reads it from `tent_stays`. */
export type TodayStay = {
  booking_number: string;
  tent_id: string;
  checkin_date: string;
  checkout_date: string;
  adults: number | null;
  children: number | null;
  guests: number | null;
  guest_name: string | null;
  phone: string | null;
  note: string | null;
  late_checkout: boolean | null;
  late_checkout_addon: boolean | null;
  late_checkout_csv: boolean | null;
  raw: unknown;
};

/** A guest's own digital check-in on the website (`check_ins`). */
export type TodayCheckIn = { booking_number: string; checked_in_at: string };

/** One booking arriving or leaving today, with all of its tents. */
export type TodayGuest = {
  bookingNumber: string;
  name: string;
  /** Tent ids in tent order. */
  tents: string[];
  adults: number;
  children: number;
  phone: string | null;
  note: string | null;
  lateCheckout: boolean;
  /** Opens the booking in StayBoost; null for stays without a StayBoost id. */
  manageUrl: string | null;
  /** When the guest checked in on the website, earliest first. */
  checkedInAt: string | null;
};

const key = (bookingNumber: string) => bookingNumber.trim().toUpperCase();
const tentNo = (tentId: string) => TENT_BY_ID[tentId]?.no ?? 99;

function group(stays: TodayStay[], checkIns: Map<string, string>): TodayGuest[] {
  const byBooking = new Map<string, TodayStay[]>();
  for (const stay of stays) {
    const rows = byBooking.get(key(stay.booking_number)) ?? [];
    rows.push(stay);
    byBooking.set(key(stay.booking_number), rows);
  }
  return [...byBooking.entries()].map(([bookingNumber, rows]) => {
    rows.sort((a, b) => tentNo(a.tent_id) - tentNo(b.tent_id));
    const notes = [...new Set(rows.flatMap((row) => row.note?.split("\n") ?? []).map((line) => line.trim()))];
    return {
      bookingNumber,
      name: rows.find((row) => row.guest_name?.trim())?.guest_name?.trim() ?? "Gäst",
      tents: [...new Set(rows.map((row) => row.tent_id))],
      // Older imported rows may only carry the total number of guests.
      adults: rows.reduce(
        (sum, row) =>
          sum + (Number(row.adults) > 0 ? Number(row.adults) : Math.max(0, Number(row.guests ?? 0) - Number(row.children ?? 0))),
        0,
      ),
      children: rows.reduce((sum, row) => sum + Number(row.children ?? 0), 0),
      phone: rows.find((row) => row.phone?.trim())?.phone?.trim() ?? null,
      note: notes.filter(Boolean).join("\n") || null,
      lateCheckout: rows.some((row) => row.late_checkout || row.late_checkout_addon || row.late_checkout_csv),
      manageUrl:
        rows
          .map((row) => stayboostBookingAdminUrl((row.raw as { stayboost_id?: unknown } | null)?.stayboost_id))
          .find(Boolean) ?? null,
      checkedInAt: checkIns.get(bookingNumber) ?? null,
    };
  });
}

/**
 * Today's arrivals and departures, one entry per booking. Arrivals that have
 * not checked in on the website come first, so the host sees who is still on
 * the way; then everything is in tent order.
 */
export function todayGuests(stays: TodayStay[], checkIns: TodayCheckIn[], today: string) {
  const firstCheckIn = new Map<string, string>();
  for (const row of checkIns) {
    const bookingNumber = key(row.booking_number);
    const earlier = firstCheckIn.get(bookingNumber);
    if (!earlier || row.checked_in_at < earlier) firstCheckIn.set(bookingNumber, row.checked_in_at);
  }
  const byTent = (a: TodayGuest, b: TodayGuest) => tentNo(a.tents[0]) - tentNo(b.tents[0]);
  const arrivals = group(stays.filter((stay) => stay.checkin_date === today), firstCheckIn).sort(
    (a, b) => Number(Boolean(a.checkedInAt)) - Number(Boolean(b.checkedInAt)) || byTent(a, b),
  );
  const departures = group(stays.filter((stay) => stay.checkout_date === today), firstCheckIn).sort(byTent);
  return { arrivals, departures, checkedIn: arrivals.filter((guest) => guest.checkedInAt).length };
}

/** "2 vuxna + 2 barn", "1 vuxen". */
export function partyLabel(adults: number, children: number): string {
  const grownUps = `${adults} ${adults === 1 ? "vuxen" : "vuxna"}`;
  return children > 0 ? `${grownUps} + ${children} barn` : grownUps;
}

/** "15:42" in Swedish time. */
export function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Stockholm" });
}
