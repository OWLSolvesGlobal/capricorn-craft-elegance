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
  "Bull Denim",
  "Aquatech",
  "Domestic",
  "Polyfibre",
  "Custom / Other",
] as const;

export const QUOTE_STATUSES = ["draft", "sent", "accepted", "declined"] as const;

export const VAT_RATE = 0.175; // 17.5% Barbados VAT

export const COMPANY_INFO = {
  name: "CAPRICORN DRAPERY",
  established: "EST. 1986",
  address: "Bldg. #12, Wildey Industrial Park, Wildey, St. Michael, Barbados, W.I.",
  phone: "(246)-424-7702 / 426-3530 / 426-1558",
  fax: "(246)-426-1558",
  email: "capricorn@caribsurf.com",
  website: "www.capricorndrapery.com",
  vatRegistration: "3601157005",
  tagline: "Absolutely Every And Anything In Soft Furnishings - ABSOLUTELY.",
  bankDetails: {
    bank: "CIBC FIRST CARIBBEAN INTERNATIONAL BANK",
    branch: "SUNSET CREST BRANCH ST JAMES",
    accountNo: "1081024",
    accountName: "CAPRICORN DRAPERY",
    transitNo: "09646",
    swiftCode: "FCIB BB BB",
  },
  depositTerms: "60% DEPOSIT PAYABLE WITH ORDER BY CASH, CHEQUE OR DIRECT TRANSFER.",
};
