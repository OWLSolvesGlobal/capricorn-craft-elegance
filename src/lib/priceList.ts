/**
 * Capricorn Drapery – 2026 Price List
 * Prices auto-fill the Unit Price field when a matching service + item is selected.
 * Context-aware: suggestions change based on selected sub-options.
 */

export interface PriceEntry {
  label: string;
  price: number;
  unit: string;
  fabricEstimate?: string;
  /** If set, this entry only shows when one of the sub-option keys matches the given value */
  conditions?: Record<string, string[]>;
  /** Hint shown in the dropdown */
  hint?: string;
}

// Keyed by the SERVICE_TYPE value from constants.ts
export const PRICE_LIST: Record<string, PriceEntry[]> = {
  "Curtains & Drapery": [
    // Style-specific curtain making
    { label: "Triple Pleat Drapes", price: 85.0, unit: "per panel", conditions: { curtain_style: ["Triple Pleat"] } },
    { label: "Pinch Pleat Drapes", price: 85.0, unit: "per panel", conditions: { curtain_style: ["Pinch Pleat"] } },
    { label: "Eyelet / Grommet Drapes", price: 75.0, unit: "per panel", conditions: { curtain_style: ["Eyelet / Grommet"] } },
    { label: "Wave / S-Fold Drapes", price: 80.0, unit: "per panel", conditions: { curtain_style: ["Wave / S-Fold"] } },
    { label: "Rod Pocket Drapes", price: 40.0, unit: "per panel", conditions: { curtain_style: ["Rod Pocket"] } },
    // Shown when no style is selected yet (all options visible)
    { label: "Triple Pleat Drapes", price: 85.0, unit: "per panel", conditions: { curtain_style: [""] } },
    { label: "Rod Pocket Drapes", price: 40.0, unit: "per panel", conditions: { curtain_style: [""] } },

    // Lining prices (match lining sub-option)
    { label: "Cotton Lining", price: 29.95, unit: "per yard", conditions: { lining: ["Standard Lining"] } },
    { label: "Blackout Lining", price: 33.95, unit: "per yard", conditions: { lining: ["Blackout Lining"] } },
    { label: "Thermal Lining", price: 35.95, unit: "per yard", conditions: { lining: ["Thermal Lining"] } },
    { label: "Interlining", price: 38.95, unit: "per yard", conditions: { lining: ["Interlining"] } },
    // When no lining selected, show both common options
    { label: "Cotton Lining", price: 29.95, unit: "per yard", conditions: { lining: [""] } },
    { label: "Blackout Lining", price: 33.95, unit: "per yard", conditions: { lining: [""] } },

    // Pelmets & installation (always shown)
    { label: "Wooden Pelmet", price: 260.0, unit: "each" },
    { label: "Velcro Pelmet", price: 75.0, unit: "each" },
    { label: "Installation", price: 55.0, unit: "per opening" },
  ],
  "Blinds & Shades": [
    // Mount-specific installation
    { label: "Roman Inside Mount – Installation", price: 60.0, unit: "per opening", conditions: { mount_type: ["Inside Mount"], blind_type: ["Roman Blind"] } },
    { label: "Inside Mount – Installation", price: 55.0, unit: "per opening", conditions: { mount_type: ["Inside Mount"] } },
    { label: "Outside Mount – Installation", price: 55.0, unit: "per opening", conditions: { mount_type: ["Outside Mount"] } },
    // Control-type related
    { label: "Motorized Upgrade", price: 150.0, unit: "per blind", conditions: { control_type: ["Motorized"] } },
    // General
    { label: "Standard Installation", price: 55.0, unit: "per opening" },
  ],
  "Upholstery - Sofas": [
    // Seat config specific
    { label: "1-Seater Sofa", price: 400.0, unit: "each", fabricEstimate: "10 yds", conditions: { seat_config: ["1-Seater"] } },
    { label: "2-Seater Sofa", price: 575.0, unit: "each", fabricEstimate: "14 yds", conditions: { seat_config: ["2-Seater"] } },
    { label: "3-Seater Sofa", price: 750.0, unit: "each", fabricEstimate: "18 yds", conditions: { seat_config: ["3-Seater"] } },
    { label: "L-Shaped / Sectional Sofa", price: 1200.0, unit: "each", fabricEstimate: "28 yds", conditions: { seat_config: ["L-Shaped / Sectional"] } },
    // Work type specific
    { label: "Slip Cover Only", price: 350.0, unit: "each", conditions: { work_type: ["Slip Cover Only"] } },
    { label: "Cushion Covers Only", price: 120.0, unit: "per cushion", conditions: { work_type: ["Cushion Covers Only"] } },
    // General (no sub-option selected)
    { label: "Two Seater", price: 575.0, unit: "each", fabricEstimate: "14 yds" },
    { label: "Three Seater", price: 750.0, unit: "each", fabricEstimate: "18 yds" },
    { label: "Recliner", price: 550.0, unit: "each", fabricEstimate: "11 yds" },
  ],
  "Upholstery - Chairs": [
    // Chair type specific
    { label: "Dining Chair – Upholstery", price: 50.0, unit: "each", conditions: { chair_type: ["Dining Chair"] } },
    { label: "Dining Chair – Slipcover", price: 40.0, unit: "each", conditions: { chair_type: ["Dining Chair"], work_type: ["Slip Cover Only"] } },
    { label: "Arm Chair – Full Recovery", price: 450.0, unit: "each", conditions: { chair_type: ["Arm Chair"] } },
    { label: "Bar Stool Seat Pad", price: 45.0, unit: "each", conditions: { chair_type: ["Bar Stool"] } },
    // General
    { label: "Arm Chair", price: 450.0, unit: "each" },
    { label: "Dining Seat – Upholstery", price: 50.0, unit: "each" },
    { label: "Dining Seat – Slipcover", price: 40.0, unit: "each" },
    { label: "Ottoman", price: 95.0, unit: "each", fabricEstimate: "1.5 yds" },
  ],
  "Upholstery - Headboards": [
    // Bed size specific
    { label: "King Headboard", price: 750.0, unit: "each", conditions: { bed_size: ["King"] } },
    { label: "Super King Headboard", price: 850.0, unit: "each", conditions: { bed_size: ["Super King"] } },
    { label: "Queen Headboard", price: 650.0, unit: "each", conditions: { bed_size: ["Queen"] } },
    { label: "Double Headboard", price: 550.0, unit: "each", conditions: { bed_size: ["Double / Full"] } },
    { label: "Twin Headboard", price: 350.0, unit: "each", conditions: { bed_size: ["Single / Twin"] } },
    // Work type specific
    { label: "Slip Cover", price: 100.0, unit: "each", conditions: { work_type: ["Slip Cover"] } },
    // General
    { label: "King Headboard", price: 750.0, unit: "each" },
    { label: "Queen Headboard", price: 650.0, unit: "each" },
    { label: "Twin Headboard", price: 350.0, unit: "each" },
    { label: "Slip Cover", price: 100.0, unit: "each" },
  ],
  "Bed Skirts": [
    { label: "King Bedskirt", price: 120.0, unit: "each", conditions: { bed_size: ["King", "Super King"] } },
    { label: "Queen Bedskirt", price: 100.0, unit: "each", conditions: { bed_size: ["Queen"] } },
    { label: "Double Bedskirt", price: 90.0, unit: "each", conditions: { bed_size: ["Double / Full"] } },
    { label: "Twin Bedskirt", price: 75.0, unit: "each", conditions: { bed_size: ["Single / Twin"] } },
    // General
    { label: "King Bedskirt", price: 120.0, unit: "each" },
  ],
  "Lounger Pads": [
    { label: "Full Length Lounger Pad", price: 140.0, unit: "each", conditions: { pad_type: ["Full Length Pad"] } },
    { label: "Seat Pad Only", price: 80.0, unit: "each", conditions: { pad_type: ["Seat Pad Only"] } },
    { label: "Back Pad Only", price: 70.0, unit: "each", conditions: { pad_type: ["Back Pad Only"] } },
    { label: "Cushion", price: 55.0, unit: "each", conditions: { pad_type: ["Cushion Set"] } },
    // General
    { label: "Lounger Pad", price: 140.0, unit: "each" },
    { label: "Cushion", price: 55.0, unit: "each" },
    { label: "Bolster", price: 45.0, unit: "each" },
    { label: "Lumbar", price: 35.0, unit: "each" },
  ],
  "Commercial Projects": [
    { label: "Umbrella", price: 1350.0, unit: "each" },
  ],
};

// Hardware & Materials – shown contextually based on rod setup
export const HARDWARE_PRICES: PriceEntry[] = [
  // Rod-specific hardware
  { label: "Wooden Pole – 96″", price: 188.93, unit: "each", conditions: { rod_setup: ["Single Rod", "Double Rod (Sheer + Blackout)", "Triple Rod"] } },
  { label: "Wooden Pole – 72″", price: 139.93, unit: "each", conditions: { rod_setup: ["Single Rod", "Double Rod (Sheer + Blackout)", "Triple Rod"] } },
  { label: "Wooden Rings (pack of 7)", price: 62.93, unit: "per pack", conditions: { rod_setup: ["Single Rod", "Double Rod (Sheer + Blackout)", "Triple Rod"] } },
  { label: "Wooden Double Brackets", price: 90.93, unit: "each", conditions: { rod_setup: ["Double Rod (Sheer + Blackout)"] } },
  { label: "Wooden Single Brackets", price: 62.93, unit: "each", conditions: { rod_setup: ["Single Rod"] } },
  { label: "Small Wooden Finials", price: 83.95, unit: "per pair", conditions: { rod_setup: ["Single Rod", "Double Rod (Sheer + Blackout)", "Triple Rod"] } },
  { label: "Large Wooden Finials", price: 118.93, unit: "per pair", conditions: { rod_setup: ["Single Rod", "Double Rod (Sheer + Blackout)", "Triple Rod"] } },
  // Track hardware
  { label: "Track – 72″ (incl. brackets)", price: 42.0, unit: "each", conditions: { rod_setup: ["Ceiling Track", "Motorized Track"] } },
  { label: "Track Double Brackets", price: 13.93, unit: "each", conditions: { rod_setup: ["Ceiling Track", "Motorized Track"] } },
  // Always available materials
  { label: "Velcro", price: 15.0, unit: "per yard" },
  { label: "Leatherette", price: 35.0, unit: "per yard" },
  { label: "Leatherair", price: 40.0, unit: "per yard" },
];

/**
 * Filter price entries based on current sub-option selections.
 * - Entries with no conditions always show.
 * - Entries with conditions show only if at least one condition key
 *   matches the current sub-option value (or the sub-option is empty/"").
 */
export function getFilteredPrices(
  allPrices: PriceEntry[],
  subOptions: Record<string, string>
): PriceEntry[] {
  const hasAnySubOption = Object.values(subOptions).some((v) => v && v !== "");

  return allPrices.filter((entry) => {
    if (!entry.conditions) return true; // No conditions = always show

    // Check if any condition matches
    return Object.entries(entry.conditions).some(([key, allowedValues]) => {
      const currentValue = subOptions[key] || "";
      // If the condition includes "" it means "show when nothing selected"
      if (!hasAnySubOption && allowedValues.includes("")) return true;
      if (allowedValues.includes("")) return false; // Only for empty state
      return allowedValues.includes(currentValue);
    });
  });

  // Deduplicate by label (keep first match)
}

/** Deduplicate price entries by label, keeping the first (most specific) match */
export function deduplicatePrices(prices: PriceEntry[]): PriceEntry[] {
  const seen = new Set<string>();
  return prices.filter((p) => {
    if (seen.has(p.label)) return false;
    seen.add(p.label);
    return true;
  });
}
