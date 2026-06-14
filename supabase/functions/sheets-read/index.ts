import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SPREADSHEET_ID = "1-ou2-_Y8t6Wsd2dzor8-m-fvAuEGsDGk8eGQJlovS8w";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";
const TABS = ["Quotes", "Invoices", "Receipts"] as const;
type TabName = typeof TABS[number];

type Row = Record<string, string>;
type SheetData = { Quotes: Row[]; Invoices: Row[]; Receipts: Row[] };

let cache: { at: number; data: SheetData } | null = null;
const CACHE_MS = 60_000;

function rowsToObjects(values: string[][]): Row[] {
  if (!values || values.length < 2) return [];
  const headers = values[0].map((h) => (h ?? "").trim());
  return values.slice(1)
    .filter((r) => r.some((c) => (c ?? "").trim() !== ""))
    .map((r) => {
      const obj: Row = {};
      headers.forEach((h, i) => { obj[h] = (r[i] ?? "").toString(); });
      return obj;
    });
}

async function fetchSheet(): Promise<SheetData> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const CONNECTION_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");
  if (!LOVABLE_API_KEY || !CONNECTION_KEY) {
    throw new Error("Missing connector credentials");
  }
  const params = TABS.map((t) => `ranges=${t}!A:Z`).join("&");
  const url = `${GATEWAY_URL}/spreadsheets/${SPREADSHEET_ID}/values:batchGet?${params}&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": CONNECTION_KEY,
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Sheets gateway ${res.status}: ${text}`);
  const json = JSON.parse(text);
  const ranges = (json.valueRanges ?? []) as Array<{ values?: any[][] }>;
  const data: SheetData = { Quotes: [], Invoices: [], Receipts: [] };
  TABS.forEach((tab, i) => {
    const rawVals = (ranges[i]?.values ?? []).map((row) =>
      row.map((c: unknown) => (c == null ? "" : String(c)))
    );
    data[tab] = rowsToObjects(rawVals);
  });
  cache = { at: Date.now(), data };
  return data;
}

const toNum = (v: unknown): number => {
  if (v == null) return 0;
  const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
};

const get = (r: Row, ...keys: string[]): string => {
  for (const k of keys) {
    const found = Object.keys(r).find((rk) => rk.toLowerCase() === k.toLowerCase());
    if (found && r[found] != null && r[found] !== "") return r[found];
  }
  return "";
};

function buildSummary(d: SheetData) {
  const quotesTotal = d.Quotes.reduce((s, r) => s + toNum(get(r, "Total")), 0);
  const invoicesTotal = d.Invoices.reduce((s, r) => s + toNum(get(r, "Total")), 0);
  const receiptsTotal = d.Receipts.reduce((s, r) => s + toNum(get(r, "Amount Received", "Amount")), 0);

  // Outstanding from invoices
  const now = Date.now();
  const buckets = { current: 0, b30: 0, b60: 0, b60plus: 0 };
  let outstanding = 0;
  for (const r of d.Invoices) {
    const balance = toNum(get(r, "Balance")) || (toNum(get(r, "Total")) - toNum(get(r, "Amount Paid")));
    if (balance <= 0.001) continue;
    outstanding += balance;
    const dueStr = get(r, "Due Date", "Date Issued", "Date");
    const due = dueStr ? Date.parse(dueStr) : NaN;
    const days = isNaN(due) ? 0 : Math.floor((now - due) / 86_400_000);
    if (days <= 0) buckets.current += balance;
    else if (days <= 30) buckets.b30 += balance;
    else if (days <= 60) buckets.b60 += balance;
    else buckets.b60plus += balance;
  }

  // Recent activity
  type Act = { type: "Quote" | "Invoice" | "Receipt"; ref: string; client: string; date: string; amount: number; ts: number };
  const activity: Act[] = [];
  for (const r of d.Quotes) {
    const date = get(r, "Date");
    activity.push({ type: "Quote", ref: get(r, "Quote Number"), client: get(r, "Client Name"), date, amount: toNum(get(r, "Total")), ts: Date.parse(date) || 0 });
  }
  for (const r of d.Invoices) {
    const date = get(r, "Date Issued", "Date");
    activity.push({ type: "Invoice", ref: get(r, "Invoice Number"), client: get(r, "Client Name"), date, amount: toNum(get(r, "Total")), ts: Date.parse(date) || 0 });
  }
  for (const r of d.Receipts) {
    const date = get(r, "Date");
    activity.push({ type: "Receipt", ref: get(r, "Receipt Number"), client: get(r, "Client Name"), date, amount: toNum(get(r, "Amount Received", "Amount")), ts: Date.parse(date) || 0 });
  }
  activity.sort((a, b) => b.ts - a.ts);
  const recent = activity.slice(0, 10);

  // Per-client rollup
  const clients = new Map<string, { name: string; quotes: number; quoted: number; invoiced: number; received: number; outstanding: number }>();
  const ensure = (name: string) => {
    const key = name.trim();
    if (!key) return null;
    if (!clients.has(key)) clients.set(key, { name: key, quotes: 0, quoted: 0, invoiced: 0, received: 0, outstanding: 0 });
    return clients.get(key)!;
  };
  for (const r of d.Quotes) {
    const c = ensure(get(r, "Client Name"));
    if (!c) continue;
    c.quotes += 1;
    c.quoted += toNum(get(r, "Total"));
  }
  for (const r of d.Invoices) {
    const c = ensure(get(r, "Client Name"));
    if (!c) continue;
    c.invoiced += toNum(get(r, "Total"));
    const bal = toNum(get(r, "Balance")) || (toNum(get(r, "Total")) - toNum(get(r, "Amount Paid")));
    if (bal > 0) c.outstanding += bal;
  }
  for (const r of d.Receipts) {
    const c = ensure(get(r, "Client Name"));
    if (!c) continue;
    c.received += toNum(get(r, "Amount Received", "Amount"));
  }

  return {
    totals: {
      Quotes: { count: d.Quotes.length, total: quotesTotal },
      Invoices: { count: d.Invoices.length, total: invoicesTotal },
      Receipts: { count: d.Receipts.length, total: receiptsTotal },
    },
    outstanding: { total: outstanding, ...buckets },
    recent,
    clients: Array.from(clients.values()).sort((a, b) => b.outstanding - a.outstanding || a.name.localeCompare(b.name)),
  };
}

function buildClientList(d: SheetData): string[] {
  const set = new Set<string>();
  for (const tab of TABS) for (const r of d[tab]) {
    const n = get(r, "Client Name").trim();
    if (n) set.add(n);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

function buildClientDetail(d: SheetData, name: string) {
  const norm = name.trim().toLowerCase();
  const match = (r: Row) => get(r, "Client Name").trim().toLowerCase() === norm;
  const quotes = d.Quotes.filter(match);
  const invoices = d.Invoices.filter(match);
  const receipts = d.Receipts.filter(match);
  const sample = quotes[0] ?? invoices[0] ?? receipts[0] ?? null;
  const totalInvoiced = invoices.reduce((s, r) => s + toNum(get(r, "Total")), 0);
  const totalReceived = receipts.reduce((s, r) => s + toNum(get(r, "Amount Received", "Amount")), 0);
  const outstanding = invoices.reduce((s, r) => {
    const bal = toNum(get(r, "Balance")) || (toNum(get(r, "Total")) - toNum(get(r, "Amount Paid")));
    return bal > 0 ? s + bal : s;
  }, 0);
  return {
    name,
    email: sample ? get(sample, "Client Email", "Email") : "",
    phone: sample ? get(sample, "Client Phone", "Phone") : "",
    quotes,
    invoices,
    receipts,
    totals: { invoiced: totalInvoiced, received: totalReceived, outstanding },
  };
}

function buildProjects(d: SheetData) {
  type Project = {
    id: string; client: string; description: string;
    quoteRef: string; quoteDate: string; quoteTotal: number; quoteStatus: string;
    invoiceRef: string; invoiceDate: string; dueDate: string; invoiceTotal: number; invoiceStatus: string;
    receiptRef: string; receiptDate: string; receiptAmount: number; method: string;
  };
  const projects: Project[] = [];
  const usedInvoices = new Set<string>();

  for (const q of d.Quotes) {
    const quoteNum = get(q, "Quote Number").trim();
    if (!quoteNum) continue;
    const inv = d.Invoices.find((r) => get(r, "Quote Number").trim() === quoteNum);
    let rec: Row | undefined;
    if (inv) {
      const invNum = get(inv, "Invoice Number").trim();
      usedInvoices.add(invNum);
      rec = d.Receipts.find((r) => get(r, "Invoice Number").trim() === invNum);
    }
    projects.push({
      id: quoteNum,
      client: get(q, "Client Name"),
      description: get(q, "Project / Description", "Project/Description", "Description"),
      quoteRef: quoteNum,
      quoteDate: get(q, "Date"),
      quoteTotal: toNum(get(q, "Total")),
      quoteStatus: get(q, "Status"),
      invoiceRef: inv ? get(inv, "Invoice Number") : "",
      invoiceDate: inv ? get(inv, "Date Issued", "Date") : "",
      dueDate: inv ? get(inv, "Due Date") : "",
      invoiceTotal: inv ? toNum(get(inv, "Total")) : 0,
      invoiceStatus: inv ? get(inv, "Status") : "",
      receiptRef: rec ? get(rec, "Receipt Number") : "",
      receiptDate: rec ? get(rec, "Date") : "",
      receiptAmount: rec ? toNum(get(rec, "Amount Received", "Amount")) : 0,
      method: rec ? get(rec, "Method") : "",
    });
  }

  for (const inv of d.Invoices) {
    const invNum = get(inv, "Invoice Number").trim();
    if (!invNum || usedInvoices.has(invNum)) continue;
    const rec = d.Receipts.find((r) => get(r, "Invoice Number").trim() === invNum);
    projects.push({
      id: invNum,
      client: get(inv, "Client Name"),
      description: "",
      quoteRef: get(inv, "Quote Number"),
      quoteDate: "",
      quoteTotal: 0,
      quoteStatus: "",
      invoiceRef: invNum,
      invoiceDate: get(inv, "Date Issued", "Date"),
      dueDate: get(inv, "Due Date"),
      invoiceTotal: toNum(get(inv, "Total")),
      invoiceStatus: get(inv, "Status"),
      receiptRef: rec ? get(rec, "Receipt Number") : "",
      receiptDate: rec ? get(rec, "Date") : "",
      receiptAmount: rec ? toNum(get(rec, "Amount Received", "Amount")) : 0,
      method: rec ? get(rec, "Method") : "",
    });
  }

  projects.sort((a, b) => {
    const ac = !!a.receiptDate, bc = !!b.receiptDate;
    if (ac !== bc) return ac ? 1 : -1;
    const aD = a.quoteDate || a.invoiceDate, bD = b.quoteDate || b.invoiceDate;
    return (Date.parse(bD) || 0) - (Date.parse(aD) || 0);
  });

  const q2i: number[] = [], i2r: number[] = [], cyc: number[] = [];
  for (const p of projects) {
    const qT = p.quoteDate ? Date.parse(p.quoteDate) : NaN;
    const iT = p.invoiceDate ? Date.parse(p.invoiceDate) : NaN;
    const rT = p.receiptDate ? Date.parse(p.receiptDate) : NaN;
    if (!isNaN(qT) && !isNaN(iT)) { const days = Math.floor((iT - qT) / 86_400_000); if (days >= 0) q2i.push(days); }
    if (!isNaN(iT) && !isNaN(rT)) { const days = Math.floor((rT - iT) / 86_400_000); if (days >= 0) i2r.push(days); }
    if (!isNaN(qT) && !isNaN(rT)) { const days = Math.floor((rT - qT) / 86_400_000); if (days >= 0) cyc.push(days); }
  }
  const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : null;

  return {
    projects,
    metrics: {
      avgQuoteToInvoice: avg(q2i),
      avgInvoiceToReceipt: avg(i2r),
      avgTotalCycle: avg(cyc),
      totalProjects: projects.length,
      inProgress: projects.filter((p) => !p.receiptDate).length,
      completed: projects.filter((p) => !!p.receiptDate).length,
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: claimsErr } = await supabase.auth.getClaims(token);
    if (claimsErr || !claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "summary";
    const data = await fetchSheet();

    let payload: unknown;
    if (action === "summary") payload = buildSummary(data);
    else if (action === "clients") payload = { clients: buildClientList(data) };
    else if (action === "projects") payload = buildProjects(data);
    else if (action === "client") {
      const name = url.searchParams.get("name") ?? "";
      if (!name) {
        return new Response(JSON.stringify({ error: "name is required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      payload = buildClientDetail(data, name);
    } else {
      return new Response(JSON.stringify({ error: "Unknown action" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify(payload), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});