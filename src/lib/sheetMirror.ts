import { supabase } from "@/integrations/supabase/client";

type Kind = "quote" | "invoice" | "receipt";
type Op = "append" | "update";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sheets-write`;

export async function mirrorToSheet(
  kind: Kind,
  op: Op,
  row: Record<string, unknown>,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return { ok: false, error: "Not signed in" };
    const res = await fetch(FN_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ kind, op, row }),
    });
    if (!res.ok) {
      const text = await res.text();
      return { ok: false, error: text };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Best-effort: stamp sheet_synced_at on the DB row. */
export async function markSynced(
  table: "quotes" | "invoices" | "receipts",
  id: string,
) {
  await supabase.from(table).update({ sheet_synced_at: new Date().toISOString() }).eq("id", id);
}