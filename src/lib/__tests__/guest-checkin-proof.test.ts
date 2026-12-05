import { describe, expect, it } from "vitest";
import { makeProof, verifyProof } from "../../../supabase/functions/_shared/guest-checkin-proof";

describe("guest check-in confirmation", () => {
  const id = "5eed0000-0000-4000-8000-000000000001";
  const binding = "5eed0000-0000-4000-8000-000000000002";
  const now = Date.UTC(2027, 5, 1, 12);
  it("accepts a current link and expires it at the promised time", async () => {
    const link = await makeProof(id, binding, now);
    expect(await verifyProof(link, binding, now + 1000)).toBe(true);
    expect(await verifyProof(link, binding, now + 20 * 60_000)).toBe(false);
  });
  it("invalidates previously issued links when the booking binding changes", async () => {
    const link = await makeProof(id, binding, now);
    expect(await verifyProof(link, crypto.randomUUID(), now)).toBe(false);
  });
});
