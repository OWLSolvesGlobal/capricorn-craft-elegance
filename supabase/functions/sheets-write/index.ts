import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SPREADSHEET_ID = "1-ou2-_Y8t6Wsd2dzor8-m-fvAuEGsDGk8eGQJlovS8w";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";

type Tab = "Quotes" | "Invoices" | "Receipts";

// Column order MUST match the headers in each Sheet tab (row 1).
const COLUMNS: Record<Tab, string[]> = {
  Quotes: [
    "Quote Number", "Date", "Client Name", "Client Email", "Client Phone",
    "Project / Description", "Subtotal", "VAT (17.5%)", "Total", "Status",
  ],
  Invoices: [
    "Invoice Number", "Date Issued", "Due Date", "Quote Number", "Client Name",
    "Total", "Amount Paid", "Balance", "Status",
  ],
  Receipts: [
    "Receipt Number", "Date", "Invoice Number", "Client Name", "Amount Received", "Method",
  ],
};

function rowFromObject(tab: Tab, row: Record<string, unknown>): (string | number)[] {
  return COLUMNS[tab].map((col) => {
    const v = row[col];
    if (v == null) return "";
    if (typeof v === "number") return v;
    return String(v);
  });
}

async function gateway(path: string, init: RequestInit = {}) {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const CONNECTION_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");
  if (!LOVABLE_API_KEY || !CONNECTION_KEY) throw new Error("Missing connector credentials");
  const res = await fetch(`${GATEWAY_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": CONNECTION_KEY,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Sheets gateway ${res.status}: ${text}`);
  return text ? JSON.parse(text) : {};
}

async function appendRow(tab: Tab, row: Record<string, unknown>) {
  const values = [rowFromObject(tab, row)];
  await gateway(
    `/spreadsheets/${SPREADSHEET_ID}/values/${tab}!A:Z:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    { method: "POST", body: JSON.stringify({ values }) },
  );
}

async function findRowNumber(tab: Tab, primaryKey: string): Promise<number | null> {
  const data = await gateway(`/spreadsheets/${SPREADSHEET_ID}/values/${tab}!A:A`);
  const values: string[][] = data.values ?? [];
  for (let i = 1; i < values.length; i++) {
    if ((values[i]?.[0] ?? "").toString().trim() === primaryKey.trim()) return i + 1; // 1-based
  }
  return null;
}

async function updateRow(tab: Tab, primaryKey: string, row: Record<string, unknown>) {
  const rowNum = await findRowNumber(tab, primaryKey);
  if (rowNum == null) {
    // Not found — fall back to append so we never lose data
    await appendRow(tab, row);
    return;
  }
  const lastCol = String.fromCharCode("A".charCodeAt(0) + COLUMNS[tab].length - 1);
  const range = `${tab}!A${rowNum}:${lastCol}${rowNum}`;
  await gateway(
    `/spreadsheets/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`,
    { method: "PUT", body: JSON.stringify({ values: [rowFromObject(tab, row)] }) },
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: cErr } = await supabase.auth.getClaims(token);
    if (cErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const { kind, op, row } = body as {
      kind?: "quote" | "invoice" | "receipt";
      op?: "append" | "update";
      row?: Record<string, unknown>;
    };
    if (!kind || !op || !row || typeof row !== "object") {
      return new Response(JSON.stringify({ error: "kind, op and row are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const tab: Tab = kind === "quote" ? "Quotes" : kind === "invoice" ? "Invoices" : "Receipts";
    const pkCol = COLUMNS[tab][0];
    const pk = String(row[pkCol] ?? "").trim();
    if (!pk) {
      return new Response(JSON.stringify({ error: `Missing primary key "${pkCol}"` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (op === "append") await appendRow(tab, row);
    else await updateRow(tab, pk, row);

    return new Response(JSON.stringify({ ok: true, tab, pk, op }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});