import * as XLSX from "xlsx";
import { VAT_RATE, COMPANY_INFO } from "./constants";

interface QuoteItem {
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
  image_url?: string;
  sub_options?: Record<string, string>;
}

interface QuoteData {
  quote_number: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  notes: string;
  created_at: string;
  items: QuoteItem[];
}

// Column indices: A=0 B=1 C=2 D=3 E=4 F=5 G=6 H=7
// Template layout: Qty(A) | Description(B-F merged) | Unit Price(G) | TOTAL(H)

function cell(r: number, c: number): string {
  return XLSX.utils.encode_cell({ r, c });
}

function setCell(
  ws: XLSX.WorkSheet,
  r: number,
  c: number,
  value: string | number,
  opts?: { bold?: boolean; numFmt?: string; align?: "left" | "center" | "right" }
) {
  const ref = cell(r, c);
  const cellObj: XLSX.CellObject = { t: typeof value === "number" ? "n" : "s", v: value };
  if (opts?.numFmt) cellObj.z = opts.numFmt;
  ws[ref] = cellObj;
}

function mergeCells(ws: XLSX.WorkSheet, r1: number, c1: number, r2: number, c2: number) {
  if (!ws["!merges"]) ws["!merges"] = [];
  ws["!merges"].push({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } });
}

export function generateQuoteExcel(quote: QuoteData) {
  const wb = XLSX.utils.book_new();
  const ws: XLSX.WorkSheet = {};
  ws["!merges"] = [];

  let row = 0;

  // ── Company Header ──
  setCell(ws, row, 0, COMPANY_INFO.address);
  mergeCells(ws, row, 0, row, 7);
  row++;

  setCell(ws, row, 0, `Tel:${COMPANY_INFO.phone} Fax:${COMPANY_INFO.fax}`);
  mergeCells(ws, row, 0, row, 5);
  setCell(ws, row, 6, `Quotation No. ${quote.quote_number}`);
  mergeCells(ws, row, 6, row, 7);
  row++;

  setCell(ws, row, 0, `E-mail:${COMPANY_INFO.email}`);
  mergeCells(ws, row, 0, row, 7);
  row++;

  setCell(ws, row, 0, `VAT Registration:${COMPANY_INFO.vatRegistration}`);
  mergeCells(ws, row, 0, row, 2);
  setCell(ws, row, 6, "QUOTATION");
  mergeCells(ws, row, 6, row, 7);
  row++;

  setCell(ws, row + 1, 0, `Website: ${COMPANY_INFO.website}`);
  mergeCells(ws, row + 1, 0, row + 1, 2);
  row += 2;

  // Blank row
  row++;

  // ── Customer Section ──
  setCell(ws, row, 0, "Customer");
  mergeCells(ws, row, 0, row, 5);
  setCell(ws, row, 6, "Misc");
  mergeCells(ws, row, 6, row, 7);
  row++;

  // Blank row
  row++;

  const dateStr = new Date(quote.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // Name / Date
  setCell(ws, row, 0, "Name");
  setCell(ws, row, 1, quote.client_name.toUpperCase());
  mergeCells(ws, row, 1, row, 5);
  setCell(ws, row, 6, "Date");
  setCell(ws, row, 7, dateStr);
  row++;

  // Address / Po No.
  setCell(ws, row, 0, "Address");
  setCell(ws, row, 1, (quote.client_address || "").toUpperCase());
  mergeCells(ws, row, 1, row, 5);
  setCell(ws, row, 6, "Po No.");
  setCell(ws, row, 7, "");
  row++;

  // (continued address) / Re
  setCell(ws, row, 0, "");
  setCell(ws, row, 6, "Re");
  setCell(ws, row, 7, quote.notes || "");
  row++;

  // Phone
  setCell(ws, row, 0, "Phone");
  setCell(ws, row, 1, quote.client_phone || "");
  mergeCells(ws, row, 1, row, 5);
  row++;

  // Blank row
  row++;

  // ── Items Header ──
  setCell(ws, row, 0, "Qty");
  setCell(ws, row, 1, "Description");
  mergeCells(ws, row, 1, row, 5);
  setCell(ws, row, 6, "Unit Price");
  setCell(ws, row, 7, "TOTAL");
  row++;

  // Blank row after header
  row++;

  // ── Line Items ──
  let subtotal = 0;

  // Group items by service type for the "MAKING UP:" / "REUPHOLSTERING:" section headers
  let lastServiceType = "";

  quote.items.forEach((item) => {
    const lineTotal = item.quantity * item.unit_price + item.labour_cost;
    subtotal += lineTotal;

    // Section header when service type changes
    const sectionLabel = getSectionLabel(item.service_type);
    if (item.service_type !== lastServiceType && sectionLabel) {
      setCell(ws, row, 1, `${sectionLabel}:`);
      mergeCells(ws, row, 1, row, 5);
      row++;
      lastServiceType = item.service_type;
    }

    // Build description parts like the template
    const descParts = buildDescriptionParts(item);

    descParts.forEach((part, idx) => {
      if (part.qty !== undefined && part.qty !== null) {
        setCell(ws, row, 0, part.qty);
      }
      setCell(ws, row, 1, part.text.toUpperCase());
      mergeCells(ws, row, 1, row, 5);
      if (part.unitPrice !== undefined) {
        setCell(ws, row, 6, part.unitPrice, { numFmt: "$#,##0.00" });
      }
      if (part.total !== undefined) {
        setCell(ws, row, 7, part.total, { numFmt: "$#,##0.00" });
      }
      row++;
    });

    // Blank row between items
    row++;
  });

  // ── Payment Terms ──
  row++;
  setCell(ws, row, 1, COMPANY_INFO.depositTerms);
  mergeCells(ws, row, 1, row, 7);
  row++;
  const bankLine = `${COMPANY_INFO.bankDetails.bank} ${COMPANY_INFO.bankDetails.branch}. ACCOUNT NO: ${COMPANY_INFO.bankDetails.accountNo} IN NAME OF: ${COMPANY_INFO.bankDetails.accountName}. TRANSIT NO ${COMPANY_INFO.bankDetails.transitNo} SWIFT CODE: ${COMPANY_INFO.bankDetails.swiftCode} (FOR INTERNATIONAL BANK TRANSFERS)`;
  setCell(ws, row, 1, bankLine);
  mergeCells(ws, row, 1, row, 7);
  row++;

  // Blank row
  row++;

  // ── Totals ──
  const vat = subtotal * VAT_RATE;
  const grandTotal = subtotal + vat;

  // Subtotal
  setCell(ws, row, 7, subtotal, { numFmt: "$#,##0.00" });
  row++;

  // Blank row
  row++;

  // "WE LOOK FORWARD TO SERVING YOU!" + VAT
  setCell(ws, row, 1, "WE LOOK FORWARD TO SERVING YOU!");
  mergeCells(ws, row, 1, row, 5);
  setCell(ws, row, 6, "17.5% VAT");
  setCell(ws, row, 7, vat, { numFmt: "$#,##0.00" });
  row++;

  // Blank row
  row++;

  // TOTAL
  setCell(ws, row, 6, "TOTAL");
  setCell(ws, row, 7, grandTotal, { numFmt: "$#,##0.00" });
  row++;

  // Blank rows
  row += 2;

  // Tagline
  setCell(ws, row, 0, COMPANY_INFO.tagline);
  mergeCells(ws, row, 0, row, 7);

  // ── Set range ──
  ws["!ref"] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: row, c: 7 } });

  // ── Column widths matching template ──
  ws["!cols"] = [
    { wch: 8 },   // A - Qty
    { wch: 12 },  // B - Description (merged B-F)
    { wch: 12 },  // C
    { wch: 10 },  // D
    { wch: 10 },  // E
    { wch: 10 },  // F
    { wch: 14 },  // G - Unit Price
    { wch: 14 },  // H - TOTAL
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Quotation");
  XLSX.writeFile(wb, `${quote.quote_number}.xlsx`);
}

function getSectionLabel(serviceType: string): string {
  if (serviceType.includes("Curtains")) return "MAKING UP";
  if (serviceType.includes("Blinds")) return "BLINDS & SHADES";
  if (serviceType.includes("Upholstery")) return "REUPHOLSTERING";
  if (serviceType.includes("Bed Skirts")) return "BED SKIRTS";
  if (serviceType.includes("Lounger")) return "LOUNGER PADS";
  if (serviceType.includes("Foam")) return "FOAM REPLACEMENT";
  if (serviceType.includes("Repairs")) return "REPAIRS & ALTERATIONS";
  if (serviceType.includes("Commercial")) return "COMMERCIAL";
  return "";
}

interface DescLine {
  qty?: number | string;
  text: string;
  unitPrice?: number;
  total?: number;
}

function buildDescriptionParts(item: QuoteItem): DescLine[] {
  const lines: DescLine[] = [];
  const lineTotal = item.quantity * item.unit_price + item.labour_cost;

  // Primary line: qty + main description
  let mainDesc = item.description || item.service_type;
  if (item.location) {
    mainDesc = `${item.location} — ${mainDesc}`;
  }

  // Add sub-options to description
  if (item.sub_options) {
    const subParts = Object.values(item.sub_options).filter(Boolean);
    if (subParts.length > 0) {
      mainDesc += ` (${subParts.join(", ")})`;
    }
  }

  // Add dimensions
  const dims = [item.width, item.height, item.return_thickness].filter((v) => v && v > 0);
  if (dims.length > 0) {
    mainDesc += ` — ${dims.join(" x ")}`;
  }

  lines.push({
    qty: item.quantity > 0 ? item.quantity : undefined,
    text: mainDesc,
    unitPrice: item.unit_price > 0 ? item.unit_price : undefined,
    total: lineTotal > 0 ? lineTotal : undefined,
  });

  // Fabric line (like template: "YDS FABRIC - SUNBRELLA...")
  if (item.fabric && item.fabric !== "TBD - To Be Confirmed") {
    lines.push({
      text: `FABRIC - ${item.fabric}`,
    });
  }

  // Labour as separate line if present (like template: "MAKING UP COST")
  if (item.labour_cost > 0) {
    lines.push({
      text: "LABOUR / MAKING UP COST",
      unitPrice: item.labour_cost,
      total: item.labour_cost,
    });
  }

  // Notes line
  if (item.notes) {
    lines.push({ text: item.notes });
  }

  return lines;
}
