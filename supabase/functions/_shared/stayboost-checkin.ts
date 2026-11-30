// After a guest checks in on this website, StayBoost marks the same stays as
// checked in, so the host sees one status in both places. StayBoost only
// changes a confirmed stay that includes today and is still expected.

const DEFAULT_FEED_URL = "https://dzicbkhtiafhsfizlxzw.supabase.co/functions/v1/operations-feed";
const BOOKING_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** StayBoost's check-in endpoint, next to the operations feed. Null if the feed URL is unusual. */
export function stayboostCheckInUrl(feedUrl?: string | null): string | null {
  const url = feedUrl?.trim() || DEFAULT_FEED_URL;
  const match = /^(https:\/\/[^?#]+)\/operations-feed\/?$/.exec(url);
  return match ? `${match[1]}/operations-checkin` : null;
}

/** The StayBoost booking ids the sync stored on a booking (`raw.stayboost.ids`). */
export function stayboostIds(raw: unknown): string[] {
  const link = raw && typeof raw === "object" ? (raw as { stayboost?: { ids?: unknown } }).stayboost : null;
  const ids = Array.isArray(link?.ids) ? link.ids : [];
  return [...new Set(ids.filter((id): id is string => typeof id === "string" && BOOKING_ID.test(id)))].slice(0, 20);
}

export type CheckInReport = "sent" | "skipped" | "failed";

/** Tells StayBoost about a website check-in. Never throws; a failure is only logged. */
export async function reportStayBoostCheckIn(
  raw: unknown,
  env: { token?: string | null; feedUrl?: string | null },
  send: typeof fetch = fetch,
): Promise<CheckInReport> {
  const ids = stayboostIds(raw);
  const token = env.token?.trim();
  const url = stayboostCheckInUrl(env.feedUrl);
  if (!ids.length || !token || !url) return "skipped";
  try {
    const response = await send(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
      // Deno has AbortSignal.timeout; some test environments do not.
      signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(8000) : undefined,
    });
    if (!response.ok) {
      console.error("StayBoost check-in failed", response.status);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("StayBoost check-in failed", error instanceof Error ? error.message : error);
    return "failed";
  }
}
