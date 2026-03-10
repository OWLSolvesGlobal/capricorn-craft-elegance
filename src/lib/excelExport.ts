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

export function generateQuoteExcel(quote: QuoteData) {
  const wb = XLSX.utils.book_new();
  const rows: (string | number)[][] = [];

  // Company header
  rows.push([COMPANY_INFO.name]);
  rows.push([COMPANY_INFO.established]);
  rows.push([COMPANY_INFO.address]);
  rows.push([`Tel: ${COMPANY_INFO.phone}  Fax: ${COMPANY_INFO.fax}`]);
  rows.push([`E-mail: ${COMPANY_INFO.email}`]);
  rows.push([`VAT Registration: ${COMPANY_INFO.vatRegistration}`, "", "", `Quotation No. ${quote.quote_number}`]);
  rows.push([`Website: ${COMPANY_INFO.website}`, "", "", "QUOTATION"]);
  rows.push([]);

  // Customer section
  rows.push(["Customer"]);
  const dateStr = new Date(quote.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  rows.push(["Name:", quote.client_name.toUpperCase(), "Date:", dateStr]);
  rows.push(["Address:", (quote.client_address || "").toUpperCase(), "Po No.:", ""]);
  rows.push(["Phone:", quote.client_phone || "", "Re:", quote.notes || ""]);
  rows.push([]);

  // Items header
  rows.push(["Qty", "Description", "Unit Price", "TOTAL"]);

  let subtotal = 0;

  quote.items.forEach((item) => {
    const lineTotal = item.quantity * item.unit_price + item.labour_cost;
    subtotal += lineTotal;

    // Build description like the real templates
    let desc = item.description || item.service_type;
    if (item.location) {
      desc = `${item.location} — ${desc}`;
    }
    const dims = [item.width, item.height, item.return_thickness].filter((v) => v && v > 0);
    if (dims.length > 0) {
      desc += ` (${dims.join(" x ")})`;
    }
    if (item.fabric && item.fabric !== "TBD - To Be Confirmed") {
      desc += ` — ${item.fabric}`;
    }

    rows.push([
      item.quantity > 0 ? item.quantity : "",
      desc.toUpperCase(),
      item.unit_price > 0 ? item.unit_price : "",
      lineTotal,
    ]);
  });

  rows.push([]);

  // Payment terms
  rows.push([COMPANY_INFO.depositTerms]);
  rows.push([COMPANY_INFO.bankDetails.bank]);
  rows.push([`${COMPANY_INFO.bankDetails.branch}. ACCOUNT NO: ${COMPANY_INFO.bankDetails.accountNo}`]);
  rows.push([`IN NAME OF: ${COMPANY_INFO.bankDetails.accountName}. TRANSIT NO ${COMPANY_INFO.bankDetails.transitNo}`]);
  rows.push([`SWIFT CODE: ${COMPANY_INFO.bankDetails.swiftCode} (FOR INTERNATIONAL BANK TRANSFERS)`]);
  rows.push([]);

  // Totals
  const vat = subtotal * VAT_RATE;
  const grandTotal = subtotal + vat;

  rows.push(["", "", "Subtotal:", subtotal]);
  rows.push(["", "", "17.5% VAT:", vat]);
  rows.push(["", "", "TOTAL:", grandTotal]);
  rows.push([]);
  rows.push([COMPANY_INFO.tagline]);

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Set column widths
  ws["!cols"] = [
    { wch: 14 },
    { wch: 50 },
    { wch: 14 },
    { wch: 16 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Quotation");
  XLSX.writeFile(wb, `${quote.quote_number}.xlsx`);
}
