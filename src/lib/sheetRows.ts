import { VAT_RATE } from "./constants";

interface ItemTotals {
  quantity: number;
  unit_price: number;
  labour_cost: number;
}

export function computeTotals(items: ItemTotals[]) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unit_price + i.labour_cost, 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  return { subtotal, vat, total };
}

export function quoteSheetRow(args: {
  quote_number: string;
  created_at: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  notes: string;
  status: string;
  items: ItemTotals[];
  projectFallback?: string;
}) {
  const { subtotal, vat, total } = computeTotals(args.items);
  return {
    "Quote Number": args.quote_number,
    "Date": new Date(args.created_at).toISOString().slice(0, 10),
    "Client Name": args.client_name,
    "Client Email": args.client_email || "",
    "Client Phone": args.client_phone || "",
    "Project / Description": args.notes || args.projectFallback || "",
    "Subtotal": Number(subtotal.toFixed(2)),
    "VAT (17.5%)": Number(vat.toFixed(2)),
    "Total": Number(total.toFixed(2)),
    "Status": args.status || "draft",
  };
}

export function invoiceSheetRow(args: {
  invoice_number: string;
  date_issued: string;
  due_date?: string | null;
  quote_number?: string | null;
  client_name: string;
  amount_paid: number;
  status: string;
  items: ItemTotals[];
}) {
  const { total } = computeTotals(args.items);
  const balance = Math.max(0, total - (args.amount_paid || 0));
  return {
    "Invoice Number": args.invoice_number,
    "Date Issued": args.date_issued,
    "Due Date": args.due_date || "",
    "Quote Number": args.quote_number || "",
    "Client Name": args.client_name,
    "Total": Number(total.toFixed(2)),
    "Amount Paid": Number((args.amount_paid || 0).toFixed(2)),
    "Balance": Number(balance.toFixed(2)),
    "Status": args.status,
  };
}

export function receiptSheetRow(args: {
  receipt_number: string;
  date: string;
  invoice_number?: string | null;
  client_name: string;
  amount_received: number;
  method: string;
}) {
  return {
    "Receipt Number": args.receipt_number,
    "Date": args.date,
    "Invoice Number": args.invoice_number || "",
    "Client Name": args.client_name,
    "Amount Received": Number((args.amount_received || 0).toFixed(2)),
    "Method": args.method,
  };
}