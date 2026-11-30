import { describe, expect, it } from "vitest";
import { clockTime, partyLabel, todayGuests, type TodayStay } from "./today-guests";

const today = "2026-11-30";
const stay = (over: Partial<TodayStay>): TodayStay => ({
  booking_number: "SB-0B6F2A4E1D",
  tent_id: "sjobris",
  checkin_date: today,
  checkout_date: "2026-12-02",
  adults: 2,
  children: 0,
  guests: 2,
  guest_name: "Familjen Berg",
  phone: "+46701234567",
  note: null,
  late_checkout: false,
  late_checkout_addon: false,
  late_checkout_csv: false,
  raw: { stayboost_id: "0b6f2a4e-1d2c-4f3e-9a8b-7c6d5e4f3a2b" },
  ...over,
});

describe("todayGuests", () => {
  it("shows a booking with two tents once, in tent order, with the whole party", () => {
    const { arrivals, departures } = todayGuests(
      [
        stay({ booking_number: "48213", tent_id: "lugnetsyta", adults: 2, children: 0, guest_name: null, phone: null, raw: { stayboost_id: "1a2b3c4d-0000-4000-8000-000000000002" }, note: "Tidig incheckning bokad i StayBoost." }),
        stay({ booking_number: "48213", tent_id: "sjobris", adults: 2, children: 2, guest_name: "Erik Lund", phone: "+46733334455", raw: {}, note: "Tidig incheckning bokad i StayBoost.\nTillval: Ved" }),
      ],
      [],
      today,
    );
    expect(departures).toEqual([]);
    expect(arrivals).toEqual([
      {
        bookingNumber: "48213",
        name: "Erik Lund",
        tents: ["sjobris", "lugnetsyta"],
        adults: 4,
        children: 2,
        phone: "+46733334455",
        note: "Tidig incheckning bokad i StayBoost.\nTillval: Ved",
        lateCheckout: false,
        manageUrl: "https://stayboost.se/app/bokningar?booking=1a2b3c4d-0000-4000-8000-000000000002",
        checkedInAt: null,
      },
    ]);
  });

  it("marks guests who checked in on the website and lists the ones still on the way first", () => {
    const { arrivals, checkedIn } = todayGuests(
      [
        stay({ booking_number: "SB-AAAAAAAAAA", tent_id: "sjobris", guest_name: "Anna Andersson" }),
        stay({ booking_number: "SB-BBBBBBBBBB", tent_id: "naturkarnan", guest_name: "Familjen Berg" }),
        stay({ booking_number: "SB-CCCCCCCCCC", tent_id: "lugnetsyta", guest_name: "Lukas Weber", raw: null }),
      ],
      [
        { booking_number: "sb-aaaaaaaaaa", checked_in_at: "2026-11-30T14:55:00Z" },
        { booking_number: "SB-AAAAAAAAAA", checked_in_at: "2026-11-30T14:42:00Z" },
      ],
      today,
    );
    expect(arrivals.map((guest) => [guest.name, guest.checkedInAt])).toEqual([
      ["Familjen Berg", null],
      ["Lukas Weber", null],
      ["Anna Andersson", "2026-11-30T14:42:00Z"],
    ]);
    expect(checkedIn).toBe(1);
    expect(arrivals[1].manageUrl).toBeNull();
  });

  it("lists today's departures with late checkout and leaves other stays out", () => {
    const { arrivals, departures } = todayGuests(
      [
        stay({ booking_number: "SB-1", checkin_date: "2026-11-27", checkout_date: today, late_checkout_addon: true }),
        stay({ booking_number: "SB-2", tent_id: "naturkarnan", checkin_date: "2026-11-28", checkout_date: "2026-12-01" }),
        stay({ booking_number: "SB-3", tent_id: "lugnetsyta", checkin_date: "2026-11-29", checkout_date: today, adults: 0, children: 1, guests: 3 }),
      ],
      [],
      today,
    );
    expect(arrivals).toEqual([]);
    expect(departures.map((guest) => [guest.bookingNumber, guest.lateCheckout, guest.adults, guest.children])).toEqual([
      ["SB-1", true, 2, 0],
      ["SB-3", false, 2, 1],
    ]);
  });
});

describe("labels", () => {
  it("writes the party and the time in Swedish", () => {
    expect(partyLabel(1, 0)).toBe("1 vuxen");
    expect(partyLabel(2, 2)).toBe("2 vuxna + 2 barn");
    expect(clockTime("2026-11-30T14:42:00Z")).toBe("15:42");
    expect(clockTime("2026-07-01T13:05:00Z")).toBe("15:05");
  });
});
