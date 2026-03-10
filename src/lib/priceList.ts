/**
 * Capricorn Drapery – 2026 Price List
 * Prices auto-fill the Unit Price field when a matching service + item is selected.
 * Items with missing prices are omitted (TBD).
 */

export interface PriceEntry {
  label: string;
  price: number;
  unit: string;
  fabricEstimate?: string;
}

// Keyed by the SERVICE_TYPE value from constants.ts
export const PRICE_LIST: Record<string, PriceEntry[]> = {
  "Curtains & Drapery": [
    { label: "Triple Pleat Drapes", price: 85.0, unit: "per panel" },
    { label: "Rod Pocket Drapes", price: 40.0, unit: "per panel" },
    { label: "Wooden Pelmet", price: 260.0, unit: "each" },
    { label: "Velcro Pelmet", price: 75.0, unit: "each" },
    { label: "Cotton Lining", price: 29.95, unit: "per yard" },
    { label: "Blackout Lining", price: 33.95, unit: "per yard" },
    { label: "Installation", price: 55.0, unit: "per opening" },
  ],
  "Blinds & Shades": [
    { label: "Roman Inside Mount – Installation", price: 60.0, unit: "per opening" },
    { label: "Standard Installation", price: 55.0, unit: "per opening" },
  ],
  "Upholstery - Sofas": [
    { label: "Two Seater", price: 575.0, unit: "each", fabricEstimate: "14 yds" },
    { label: "Three Seater", price: 750.0, unit: "each", fabricEstimate: "18 yds" },
    { label: "Recliner", price: 550.0, unit: "each", fabricEstimate: "11 yds" },
  ],
  "Upholstery - Chairs": [
    { label: "Arm Chair", price: 450.0, unit: "each" },
    { label: "Dining Seat – Upholstery", price: 50.0, unit: "each" },
    { label: "Dining Seat – Slipcover", price: 40.0, unit: "each" },
    { label: "Ottoman", price: 95.0, unit: "each", fabricEstimate: "1.5 yds" },
  ],
  "Upholstery - Headboards": [
    { label: "King Headboard", price: 750.0, unit: "each" },
    { label: "Queen Headboard", price: 650.0, unit: "each" },
    { label: "Twin Headboard", price: 350.0, unit: "each" },
    { label: "Slip Cover", price: 100.0, unit: "each" },
  ],
  "Bed Skirts": [
    { label: "King Bedskirt", price: 120.0, unit: "each" },
  ],
  "Lounger Pads": [
    { label: "Lounger Pad", price: 140.0, unit: "each" },
    { label: "Cushion", price: 55.0, unit: "each" },
    { label: "Bolster", price: 45.0, unit: "each" },
    { label: "Lumbar", price: 35.0, unit: "each" },
  ],
  "Commercial Projects": [
    { label: "Umbrella", price: 1350.0, unit: "each" },
  ],
};

// Hardware & Materials (cross-category, shown when relevant)
export const HARDWARE_PRICES: PriceEntry[] = [
  { label: "Wooden Pole – 96″", price: 188.93, unit: "each" },
  { label: "Wooden Pole – 72″", price: 139.93, unit: "each" },
  { label: "Wooden Rings (pack of 7)", price: 62.93, unit: "per pack" },
  { label: "Wooden Double Brackets", price: 90.93, unit: "each" },
  { label: "Wooden Single Brackets", price: 62.93, unit: "each" },
  { label: "Small Wooden Finials", price: 83.95, unit: "per pair" },
  { label: "Large Wooden Finials", price: 118.93, unit: "per pair" },
  { label: "Track – 72″ (incl. brackets)", price: 42.0, unit: "each" },
  { label: "Track Double Brackets", price: 13.93, unit: "each" },
  { label: "Velcro", price: 15.0, unit: "per yard" },
  { label: "Leatherette", price: 35.0, unit: "per yard" },
  { label: "Leatherair", price: 40.0, unit: "per yard" },
];
