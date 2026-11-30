import { describe, expect, it, vi } from "vitest";
import {
  reportStayBoostCheckIn,
  stayboostCheckInUrl,
  stayboostIds,
} from "../../../supabase/functions/_shared/stayboost-checkin";

const id = (n: number) => `${String(n).padStart(8, "0")}-1d2c-4f3e-9a8b-7c6d5e4f3a2b`;
const raw = { stayboost: { reference: "48213", ids: [id(1), id(2)] } };
const env = { token: "t".repeat(40), feedUrl: null };

describe("StayBoost check-in from the website", () => {
  it("finds StayBoost's check-in endpoint next to the feed", () => {
    expect(stayboostCheckInUrl()).toBe("https://dzicbkhtiafhsfizlxzw.supabase.co/functions/v1/operations-checkin");
    expect(stayboostCheckInUrl("https://abc.supabase.co/functions/v1/operations-feed/")).toBe(
      "https://abc.supabase.co/functions/v1/operations-checkin",
    );
    expect(stayboostCheckInUrl("http://abc.supabase.co/functions/v1/operations-feed")).toBeNull();
    expect(stayboostCheckInUrl("https://abc.example/feed")).toBeNull();
  });

  it("reads the synced StayBoost ids and nothing else", () => {
    expect(stayboostIds(raw)).toEqual([id(1), id(2)]);
    expect(stayboostIds({ stayboost: { ids: [id(1), id(1), "SB-1", 7] } })).toEqual([id(1)]);
    for (const value of [null, "x", {}, { sirvoy: {} }, { stayboost: { ids: "x" } }]) expect(stayboostIds(value)).toEqual([]);
  });

  it("posts the ids with the feed token", async () => {
    const send = vi.fn(async () => new Response("{}", { status: 200 }));
    expect(await reportStayBoostCheckIn(raw, env, send as unknown as typeof fetch)).toBe("sent");
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://dzicbkhtiafhsfizlxzw.supabase.co/functions/v1/operations-checkin");
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${"t".repeat(40)}`);
    expect(JSON.parse(String(init.body))).toEqual({ ids: [id(1), id(2)] });
  });

  it("skips without ids or token and never throws", async () => {
    const send = vi.fn(async () => new Response("{}", { status: 200 }));
    expect(await reportStayBoostCheckIn({}, env, send as unknown as typeof fetch)).toBe("skipped");
    expect(await reportStayBoostCheckIn(raw, { token: " " }, send as unknown as typeof fetch)).toBe("skipped");
    expect(send).not.toHaveBeenCalled();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const refused = vi.fn(async () => new Response("{}", { status: 401 }));
    expect(await reportStayBoostCheckIn(raw, env, refused as unknown as typeof fetch)).toBe("failed");
    const offline = vi.fn(async () => {
      throw new TypeError("network down");
    });
    expect(await reportStayBoostCheckIn(raw, env, offline as unknown as typeof fetch)).toBe("failed");
    error.mockRestore();
  });
});
