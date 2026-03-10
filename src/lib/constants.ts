export const SERVICE_TYPES = [
  "Curtains & Drapery",
  "Blinds & Shades",
  "Upholstery - Sofas",
  "Upholstery - Chairs",
  "Upholstery - Headboards",
  "Upholstery - Foam Replacement",
  "Commercial Projects",
  "Repairs & Alterations",
  "Bed Skirts",
  "Lounger Pads",
] as const;

export const FABRIC_OPTIONS = [
  "TBD - To Be Confirmed",
  "Cotton",
  "Linen",
  "Silk",
  "Velvet",
  "Polyester",
  "Sunbrella (Outdoor)",
  "Blackout",
  "Sheer / Voile",
  "Jacquard",
  "Brocade",
  "Canvas",
  "Microfiber",
  "Leather",
  "Faux Leather",
  "Custom / Other",
] as const;

export const QUOTE_STATUSES = ["draft", "sent", "accepted", "declined"] as const;

export const VAT_RATE = 0.175; // 17.5% Barbados VAT

export const COMPANY_INFO = {
  name: "Capricorn Drapery",
  phone: "(246) 555-0100",
  email: "info@capricorndrapery.com",
  address: "Bridgetown, Barbados",
};
