import { describe, expect, it } from "vitest";
import { buildBreakfastOrders, parseExplicitBreakfastDays, planBreakfastDates, stayboostBreakfastSchedule } from "./breakfast-orders";

describe("breakfast operations", () => {
  it("reads Swedish day words from a guest comment", () => {
    expect(parseExplicitBreakfastDays("2 personer frukost för två dagar")).toBe(2);
  });

  it("keeps six Sirvoy portions as six on a one-night booking", () => {
    expect(planBreakfastDates({
      checkin: "2026-06-26",
      checkout: "2026-06-27",
      totalGuests: 6,
      csvQuantity: 6,
      addonQuantity: 0,
      notes: "",
    })).toEqual([{ date: "2026-06-27", csv: 6, addon: 0, warning: null }]);
  });

  it("splits four portions into two portions on each morning", () => {
    expect(planBreakfastDates({
      checkin: "2026-07-08",
      checkout: "2026-07-10",
      totalGuests: 2,
      csvQuantity: 4,
      addonQuantity: 0,
      notes: "2 personer frukost för två dagar",
    })).toEqual([
      { date: "2026-07-09", csv: 2, addon: 0, warning: null },
      { date: "2026-07-10", csv: 2, addon: 0, warning: null },
    ]);
  });

  it("warns instead of inventing a distribution for an ambiguous order", () => {
    const plan = planBreakfastDates({
      checkin: "2026-07-02",
      checkout: "2026-07-04",
      totalGuests: 4,
      csvQuantity: 3,
      addonQuantity: 0,
      notes: "",
    });
    expect(plan).toHaveLength(1);
    expect(plan[0].date).toBe("2026-07-04");
    expect(plan[0].warning).toContain("kunde inte fördelas säkert");
  });

  it("follows the exact StayBoost days when one of three guests has breakfast", () => {
    expect(planBreakfastDates({
      checkin: "2027-07-02",
      checkout: "2027-07-04",
      totalGuests: 3,
      csvQuantity: 2,
      addonQuantity: 0,
      notes: "",
      csvSchedule: [{ date: "2027-07-03", quantity: 1 }, { date: "2027-07-04", quantity: 1 }],
    })).toEqual([
      { date: "2027-07-03", csv: 1, addon: 0, warning: null },
      { date: "2027-07-04", csv: 1, addon: 0, warning: null },
    ]);
  });

  it("ignores a StayBoost schedule that does not match the booked portions or the stay", () => {
    for (const csvSchedule of [
      [{ date: "2027-07-03", quantity: 1 }],
      [{ date: "2027-07-02", quantity: 1 }, { date: "2027-07-03", quantity: 1 }],
      [{ date: "2027-07-05", quantity: 2 }],
    ]) {
      const plan = planBreakfastDates({
        checkin: "2027-07-02",
        checkout: "2027-07-04",
        totalGuests: 3,
        csvQuantity: 2,
        addonQuantity: 0,
        notes: "",
        csvSchedule,
      });
      expect(plan).toHaveLength(1);
      expect(plan[0].warning).toContain("kunde inte fördelas säkert");
    }
  });

  it("reads the schedule stored by the StayBoost sync and rejects malformed days", () => {
    expect(stayboostBreakfastSchedule({ stayboost: { breakfast_schedule: [{ date: "2027-07-03", quantity: 2 }] } }))
      .toEqual([{ date: "2027-07-03", quantity: 2 }]);
    expect(stayboostBreakfastSchedule({ stayboost: { breakfast_schedule: [] } })).toBeNull();
    expect(stayboostBreakfastSchedule({ stayboost: { breakfast_schedule: [{ date: "3 juli", quantity: 2 }] } })).toBeNull();
    expect(stayboostBreakfastSchedule({ stayboost: { breakfast_schedule: [{ date: "2027-07-03", quantity: 0 }] } })).toBeNull();
    expect(stayboostBreakfastSchedule({ basic_info: {} })).toBeNull();
    expect(stayboostBreakfastSchedule(null)).toBeNull();
  });

  it("orders StayBoost breakfast per morning for the bakery", () => {
    const orders = buildBreakfastOrders([
      {
        booking_number: "SB-1F2E3D4C5B",
        tent_id: "lugnetsyta",
        checkin_date: "2027-06-10",
        checkout_date: "2027-06-13",
        guests: 2,
        guest_name: "Anna Gäst",
        dietary: [],
        dietary_note: null,
        breakfast_csv_quantity: 3,
        breakfast_addon_quantity: 0,
        fikapase_csv_quantity: 0,
        fikapase_addon_quantity: 0,
      },
    ], [{
      booking_number: "SB-1F2E3D4C5B",
      guest_name: "Anna Gäst",
      raw: { stayboost: { breakfast_schedule: [
        { date: "2027-06-11", quantity: 1 }, { date: "2027-06-12", quantity: 1 }, { date: "2027-06-13", quantity: 1 },
      ] } },
    }], []);
    expect(orders.filter((order) => order.kind === "breakfast").map((order) => [order.date, order.quantity, order.warning]))
      .toEqual([["2027-06-11", 1, null], ["2027-06-12", 1, null], ["2027-06-13", 1, null]]);
  });

  it("finds a nut allergy in Basic info comments", () => {
    const orders = buildBreakfastOrders([
      {
        booking_number: "B1",
        tent_id: "naturkarnan",
        checkin_date: "2026-07-19",
        checkout_date: "2026-07-20",
        guests: 2,
        guest_name: "Test Guest",
        dietary: [],
        dietary_note: null,
        breakfast_csv_quantity: 2,
        breakfast_addon_quantity: 0,
        fikapase_csv_quantity: 0,
        fikapase_addon_quantity: 0,
      },
    ], [{
      booking_number: "B1",
      guest_name: "Test Guest",
      raw: { basic_info: { "Guest comment": "Nut allergy for one guest" } },
    }], []);

    expect(orders[0].dietary).toContain("nut_allergy");
    expect(orders[0].dietaryNote).toContain("Nut allergy");
  });
});
