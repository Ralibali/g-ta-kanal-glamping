import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { t, type Lang } from "@/i18n/LanguageContext";
import { TENT_BY_ID } from "@/cleaning/config";
import { BOOKING_CONTACT } from "@/lib/booking-provider";

type Access = { tent_id: string; lock_code: string; wifi_name: string | null; wifi_password: string | null };

export function GuestAccess({ token, lang }: { token?: string | null; lang: Lang }) {
  const [rows, setRows] = useState<Access[] | null>(null);
  const [loading, setLoading] = useState(false);
  const lookup = async () => {
    if (!token || loading) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc("get_stay_access", { p_token: token });
      setRows(error ? [] : data ?? []);
    } catch { setRows([]); }
    finally { setLoading(false); }
  };
  return <div id="stay-access" className="space-y-2">
    {token && <button type="button" disabled={loading} onClick={lookup} className="rounded border px-3 py-2 font-semibold">
      {t(lang, "Visa koder för mitt boende", "Show my stay access details", "Zugangsdaten anzeigen")}
    </button>}
    {rows?.map(row => <div key={row.tent_id} className="rounded bg-muted p-3 text-foreground">
      <p>{TENT_BY_ID[row.tent_id]?.name} · <strong>{row.lock_code}</strong></p>
      {row.wifi_name && <p>Wi-Fi · {row.wifi_name}{row.wifi_password && <> · {row.wifi_password}</>}</p>}
    </div>)}
    {(!token || rows?.length === 0) && <p role="status">{token
      ? t(lang, "Inga koder finns tillgängliga just nu. För hjälp vid ankomst, mejla värden.", "No access details are available now. Email the host for arrival assistance.", "Derzeit sind keine Zugangsdaten verfügbar. Bei der Anreise hilft der Gastgeber.")
      : t(lang, "Öppna din personliga gästlänk från värden för att se koden vid ankomst. Saknar du länken?", "Open your personal guest link from the host for arrival access. Missing the link?", "Öffnen Sie zur Anreise Ihren persönlichen Gästelink. Fehlt Ihnen der Link?")}{" "}
      <a className="underline" href={"mailto:" + BOOKING_CONTACT}>{BOOKING_CONTACT}</a></p>}
  </div>;
}

export function StaffLock({ tentId }: { tentId: string }) {
  const [value, setValue] = useState("");
  return <button type="button" className="underline" onClick={async event => {
    event.stopPropagation();
    const { data } = await supabase.from("tent_access_details").select("lock_code").eq("tent_id", tentId).maybeSingle();
    setValue(data?.lock_code ?? "—");
  }}>{value || "Visa / Show"}</button>;
}
