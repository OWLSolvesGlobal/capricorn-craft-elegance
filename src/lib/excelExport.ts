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
  rows.push([COMPANY_INFO.address]);
  rows.push([`Phone: ${COMPANY_INFO.phone}  |  Email: ${COMPANY_INFO.email}`]);
  rows.push([]);

  // Quote info
  rows.push(["QUOTATION"]);
  rows.push(["Quote #:", quote.quote_number, "", "Date:", new Date(quote.created_at).toLocaleDateString()]);
  rows.push([]);

  // Client info
  rows.push(["Client Details"]);
  rows.push(["Name:", quote.client_name]);
  rows.push(["Email:", quote.client_email]);
  rows.push(["Phone:", quote.client_phone]);
  rows.push(["Address:", quote.client_address]);
  if (quote.notes) rows.push(["Notes:", quote.notes]);
  rows.push([]);

  // Items header
  rows.push([
    "Service",
    "Description",
    "Location",
    "W",
    "H",
    "Return/T",
    "Fabric",
    "Qty",
    "Unit Price ($)",
    "Labour ($)",
    "Line Total ($)",
  ]);

  let subtotal = 0;
  let totalLabour = 0;

  quote.items.forEach((item) => {
    const lineTotal = item.quantity * item.unit_price + item.labour_cost;
    subtotal += item.quantity * item.unit_price;
    totalLabour += item.labour_cost;

    rows.push([
      item.service_type,
      item.description,
      item.location,
      item.width,
      item.height,
      item.return_thickness,
      item.fabric,
      item.quantity,
      item.unit_price,
      item.labour_cost,
      lineTotal,
    ]);
  });

  rows.push([]);
  const grandSubtotal = subtotal + totalLabour;
  const vat = grandSubtotal * VAT_RATE;
  const grandTotal = grandSubtotal + vat;

  rows.push(["", "", "", "", "", "", "", "", "", "Materials Subtotal:", subtotal]);
  rows.push(["", "", "", "", "", "", "", "", "", "Labour Total:", totalLabour]);
  rows.push(["", "", "", "", "", "", "", "", "", "Subtotal:", grandSubtotal]);
  rows.push(["", "", "", "", "", "", "", "", "", "VAT (17.5%):", vat]);
  rows.push(["", "", "", "", "", "", "", "", "", "GRAND TOTAL:", grandTotal]);

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Set column widths
  ws["!cols"] = [
    { wch: 22 }, { wch: 20 }, { wch: 18 }, { wch: 8 }, { wch: 8 },
    { wch: 10 }, { wch: 16 }, { wch: 6 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Quote");
  XLSX.writeFile(wb, `${quote.quote_number}.xlsx`);
}
