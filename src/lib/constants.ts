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

// Dynamic sub-options per service type category
export const SERVICE_SUB_OPTIONS: Record<string, {
  label: string;
  key: string;
  options: string[];
}[]> = {
  "Curtains & Drapery": [
    {
      label: "Rod Setup",
      key: "rod_setup",
      options: ["Single Rod", "Double Rod (Sheer + Blackout)", "Triple Rod", "Ceiling Track", "Motorized Track"],
    },
    {
      label: "Curtain Style",
      key: "curtain_style",
      options: ["Pinch Pleat", "Double Pleat", "Pencil Pleat", "Eyelet / Grommet", "Wave / S-Fold", "Tab Top", "Rod Pocket", "Goblet Pleat"],
    },
    {
      label: "Lining",
      key: "lining",
      options: ["Unlined", "Standard Lining", "Blackout Lining", "Thermal Lining", "Interlining"],
    },
  ],
  "Blinds & Shades": [
    {
      label: "Mount Type",
      key: "mount_type",
      options: ["Inside Mount", "Outside Mount"],
    },
    {
      label: "Blind Type",
      key: "blind_type",
      options: ["Roman Blind", "Roller Blind", "Venetian Blind", "Vertical Blind", "Cellular / Honeycomb", "Panel Glide"],
    },
    {
      label: "Control",
      key: "control_type",
      options: ["Chain / Cord", "Cordless", "Motorized"],
    },
  ],
  "Upholstery - Sofas": [
    {
      label: "Work Type",
      key: "work_type",
      options: ["Full Recovery (Strip & Re-upholster)", "Slip Cover Only", "Cushion Covers Only", "Arm Caps & Headrest"],
    },
    {
      label: "Seat Config",
      key: "seat_config",
      options: ["1-Seater", "2-Seater", "3-Seater", "L-Shaped / Sectional", "Modular"],
    },
  ],
  "Upholstery - Chairs": [
    {
      label: "Work Type",
      key: "work_type",
      options: ["Full Recovery (Strip & Re-upholster)", "Slip Cover Only", "Seat Pad Only", "Back & Seat"],
    },
    {
      label: "Chair Type",
      key: "chair_type",
      options: ["Dining Chair", "Arm Chair", "Office Chair", "Bar Stool", "Accent Chair"],
    },
  ],
  "Upholstery - Headboards": [
    {
      label: "Work Type",
      key: "work_type",
      options: ["New Build", "Re-cover Existing", "Padded / Tufted", "Slip Cover"],
    },
    {
      label: "Bed Size",
      key: "bed_size",
      options: ["Single / Twin", "Double / Full", "Queen", "King", "Super King"],
    },
  ],
  "Upholstery - Foam Replacement": [
    {
      label: "Foam Type",
      key: "foam_type",
      options: ["High Density", "Medium Density", "Memory Foam", "Polyfibre Wrap", "Dacron Wrap"],
    },
  ],
  "Bed Skirts": [
    {
      label: "Style",
      key: "skirt_style",
      options: ["Pleated", "Tailored / Flat", "Gathered / Ruffled"],
    },
    {
      label: "Bed Size",
      key: "bed_size",
      options: ["Single / Twin", "Double / Full", "Queen", "King", "Super King"],
    },
  ],
  "Lounger Pads": [
    {
      label: "Pad Type",
      key: "pad_type",
      options: ["Full Length Pad", "Seat Pad Only", "Back Pad Only", "Cushion Set"],
    },
  ],
};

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
