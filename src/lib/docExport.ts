import * as XLSX from "xlsx";
import { VAT_RATE, COMPANY_INFO } from "./constants";

interface LineItemLike {
  service_type: string;
  description: string;
  location: string;
  width: number;
  height: number;
  return_thickness: number;
  fabric: string;
  quantity: number;
  unit_price: number;
  labour_cost: number;
  notes: string;
  sub_options?: Record<string, string>;
}

interface InvoiceLike {
  invoice_number: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  notes: string;
  date_issued: string;
  due_date?: string | null;
  amount_paid: number;
  items: LineItemLike[];
}

interface ReceiptLike {
  receipt_number: string;
  client_name: string;
  invoice_number?: string;
  date: string;
  amount_received: number;
  method: string;
  notes?: string;
}

const FMT = "$#,##0.00";

function setCell(ws: XLSX.WorkSheet, r: number, c: number, value: string | number, numFmt?: string) {
  const ref = XLSX.utils.encode_cell({ r, c });
  const cellObj: XLSX.CellObject = { t: typeof value === "number" ? "n" : "s", v: value };
  if (numFmt) cellObj.z = numFmt;
  ws[ref] = cellObj;
}

function merge(ws: XLSX.WorkSheet, r1: number, c1: number, r2: number, c2: number) {
  if (!ws["!merges"]) ws["!merges"] = [];
  ws["!merges"].push({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } });
}

function fmtDate(d?: string | null) {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function generateInvoiceExcel(inv: InvoiceLike) {
  const wb = XLSX.utils.book_new();
  const ws: XLSX.WorkSheet = { "!merges": [] };
  let row = 0;

  setCell(ws, row, 0, COMPANY_INFO.address); merge(ws, row, 0, row, 7); row++;
  setCell(ws, row, 0, `Tel:${COMPANY_INFO.phone}`); merge(ws, row, 0, row, 5);
  setCell(ws, row, 6, `Invoice No. ${inv.invoice_number}`); merge(ws, row, 6, row, 7); row++;
  setCell(ws, row, 0, `E-mail:${COMPANY_INFO.email}`); merge(ws, row, 0, row, 5);
  setCell(ws, row, 6, "INVOICE"); merge(ws, row, 6, row, 7); row++;
  setCell(ws, row, 0, `VAT Reg: ${COMPANY_INFO.vatRegistration}`); merge(ws, row, 0, row, 5); row++;
  row++;

  setCell(ws, row, 0, "Bill To"); merge(ws, row, 0, row, 5);
  setCell(ws, row, 6, "Details"); merge(ws, row, 6, row, 7); row++;
  setCell(ws, row, 0, "Name"); setCell(ws, row, 1, inv.client_name.toUpperCase()); merge(ws, row, 1, row, 5);
  setCell(ws, row, 6, "Date Issued"); setCell(ws, row, 7, fmtDate(inv.date_issued)); row++;
  setCell(ws, row, 0, "Address"); setCell(ws, row, 1, (inv.client_address || "").toUpperCase()); merge(ws, row, 1, row, 5);
  setCell(ws, row, 6, "Due Date"); setCell(ws, row, 7, fmtDate(inv.due_date)); row++;
  setCell(ws, row, 0, "Phone"); setCell(ws, row, 1, inv.client_phone || ""); merge(ws, row, 1, row, 5); row++;
  row++;

  setCell(ws, row, 0, "Qty"); setCell(ws, row, 1, "Description"); merge(ws, row, 1, row, 5);
  setCell(ws, row, 6, "Unit Price"); setCell(ws, row, 7, "Total"); row++;

  let subtotal = 0;
  for (const item of inv.items) {
    const lineTotal = item.quantity * item.unit_price + item.labour_cost;
    subtotal += lineTotal;
    const desc = [item.location, item.description || item.service_type].filter(Boolean).join(" — ").toUpperCase();
    setCell(ws, row, 0, item.quantity || "");
    setCell(ws, row, 1, desc); merge(ws, row, 1, row, 5);
    if (item.unit_price) setCell(ws, row, 6, item.unit_price, FMT);
    setCell(ws, row, 7, lineTotal, FMT);
    row++;
    if (item.notes) { setCell(ws, row, 1, item.notes); merge(ws, row, 1, row, 5); row++; }
  }

  row++;
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;
  const balance = total - (inv.amount_paid || 0);

  setCell(ws, row, 6, "Subtotal"); setCell(ws, row, 7, subtotal, FMT); row++;
  setCell(ws, row, 6, "17.5% VAT"); setCell(ws, row, 7, vat, FMT); row++;
  setCell(ws, row, 6, "TOTAL"); setCell(ws, row, 7, total, FMT); row++;
  setCell(ws, row, 6, "Amount Paid"); setCell(ws, row, 7, inv.amount_paid || 0, FMT); row++;
  setCell(ws, row, 6, "Balance Due"); setCell(ws, row, 7, balance, FMT); row++;

  row += 2;
  setCell(ws, row, 0, COMPANY_INFO.bankDetails.bank); merge(ws, row, 0, row, 7); row++;
  setCell(ws, row, 0, `${COMPANY_INFO.bankDetails.branch} • Acct ${COMPANY_INFO.bankDetails.accountNo} • SWIFT ${COMPANY_INFO.bankDetails.swiftCode}`);
  merge(ws, row, 0, row, 7); row++;

  ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: row, c: 7 } });
  ws["!cols"] = [{ wch: 8 }, { wch: 14 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 14 }, { wch: 14 }];

  XLSX.utils.book_append_sheet(wb, ws, "Invoice");
  XLSX.writeFile(wb, `${inv.invoice_number}.xlsx`);
}

export function generateReceiptExcel(r: ReceiptLike) {
  const wb = XLSX.utils.book_new();
  const ws: XLSX.WorkSheet = { "!merges": [] };
  let row = 0;

  setCell(ws, row, 0, COMPANY_INFO.address); merge(ws, row, 0, row, 5); row++;
  setCell(ws, row, 0, `Tel:${COMPANY_INFO.phone}`); merge(ws, row, 0, row, 3);
  setCell(ws, row, 4, `Receipt No. ${r.receipt_number}`); merge(ws, row, 4, row, 5); row++;
  setCell(ws, row, 0, `E-mail:${COMPANY_INFO.email}`); merge(ws, row, 0, row, 3);
  setCell(ws, row, 4, "RECEIPT"); merge(ws, row, 4, row, 5); row++;
  row++;

  setCell(ws, row, 0, "Received From"); setCell(ws, row, 1, r.client_name.toUpperCase()); merge(ws, row, 1, row, 5); row++;
  setCell(ws, row, 0, "Date"); setCell(ws, row, 1, fmtDate(r.date)); merge(ws, row, 1, row, 5); row++;
  if (r.invoice_number) {
    setCell(ws, row, 0, "For Invoice"); setCell(ws, row, 1, r.invoice_number); merge(ws, row, 1, row, 5); row++;
  }
  setCell(ws, row, 0, "Method"); setCell(ws, row, 1, r.method.toUpperCase()); merge(ws, row, 1, row, 5); row++;
  row++;
  setCell(ws, row, 0, "Amount"); setCell(ws, row, 5, r.amount_received, FMT); row++;
  if (r.notes) { setCell(ws, row, 0, "Notes"); setCell(ws, row, 1, r.notes); merge(ws, row, 1, row, 5); row++; }

  ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: row, c: 5 } });
  ws["!cols"] = [{ wch: 16 }, { wch: 18 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 14 }];

  XLSX.utils.book_append_sheet(wb, ws, "Receipt");
  XLSX.writeFile(wb, `${r.receipt_number}.xlsx`);
}