import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TENTS } from "@/cleaning/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TentAccessSettings() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const lock = String(values.get("code") ?? "").trim();
    if (!lock || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.from("tent_access_details").upsert({
        tent_id: String(values.get("tent")), lock_code: lock,
        wifi_name: String(values.get("wifi") ?? "").trim() || null,
        wifi_password: String(values.get("password") ?? "") || null,
      });
      if (error) throw error;
      form.reset();
      setStatus("Gästuppgifterna har sparats.");
    } catch { setStatus("Uppgifterna kunde inte sparas. Kontrollera behörighet och databasanslutning."); }
    finally { setBusy(false); }
  }
  return <Card><CardHeader><CardTitle>Lås och wifi för tältet</CardTitle></CardHeader>
    <CardContent><form onSubmit={save} className="grid max-w-md gap-3">
      <label>Tält<select name="tent" className="block w-full rounded border p-2">{TENTS.map(tent => <option key={tent.id} value={tent.id}>{tent.name}</option>)}</select></label>
      <label>Aktuell låskod<input required name="code" type="password" maxLength={40} autoComplete="off" className="block w-full rounded border p-2" /></label>
      <label>Wifi-namn (valfritt)<input name="wifi" autoComplete="off" className="block w-full rounded border p-2" /></label>
      <label>Wifi-lösenord (valfritt)<input name="password" type="password" autoComplete="new-password" className="block w-full rounded border p-2" /></label>
      <p className="text-sm text-muted-foreground">Spara tältets uppgifter efter låsbytet. Tomma wifi-fält tar bort tidigare wifi-uppgifter för tältet.</p>
      <Button type="submit" disabled={busy}>Spara gästuppgifter</Button><p role="status">{status}</p>
    </form></CardContent></Card>;
}
