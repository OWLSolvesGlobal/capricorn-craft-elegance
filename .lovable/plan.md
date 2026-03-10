

# Quotation System Plan for Capricorn Drapery

## Overview

A dedicated `/quote` page where the office assistant (or a client) can build a detailed quote with client info, multiple line items by service type, measurements (width x height x return/thickness), fabric selection, unit pricing, labour, and VAT at 17.5%. Quotes are saved to the database and can be downloaded as Excel (.xlsx).

## Authentication Recommendation

Since this tool will contain pricing data and client details, I recommend **requiring login**. This:
- Prevents random visitors from seeing your pricing structure
- Ties each quote to a staff member for accountability
- Protects client data behind RLS

The public website remains fully open. Only `/quote` and related pages are protected. We will implement a simple email/password login for staff.

## Service Categories (from your existing calculator)

1. Curtains & Drapery
2. Blinds & Shades
3. Upholstery (Sofas, Chairs, Headboards, Foam Replacement)
4. Commercial Projects
5. Repairs & Alterations
6. Bed Skirts
7. Lounger Pads

## Fabric Handling

A predefined dropdown list of common fabrics plus a **"TBD / To Be Confirmed"** option. A `fabrics` reference table stores fabric names. Prices can be entered manually per line item (since fabric cost varies by supplier/selection).

## Database Schema

```text
┌──────────────────────────┐       ┌──────────────────────────┐
│        quotes            │       │      quote_items          │
├──────────────────────────┤       ├──────────────────────────┤
│ id (uuid, PK)            │──┐    │ id (uuid, PK)            │
│ user_id (uuid, FK auth)  │  │    │ quote_id (uuid, FK)      │
│ client_name (text)       │  └───>│ service_type (text)      │
│ client_email (text)      │       │ description (text)       │
│ client_phone (text)      │       │ location (text)          │
│ client_address (text)    │       │ width (numeric)          │
│ quote_number (text)      │       │ height (numeric)         │
│ notes (text)             │       │ return_thickness (numeric)│
│ status (text)            │       │ fabric (text)            │
│ created_at (timestamptz) │       │ quantity (int)           │
│ updated_at (timestamptz) │       │ unit_price (numeric)     │
└──────────────────────────┘       │ labour_cost (numeric)    │
                                   │ notes (text)             │
                                   └──────────────────────────┘
```

- **quotes** stores client info and metadata. `quote_number` is auto-generated (e.g., `CD-20260310-001`).
- **quote_items** stores each line item with measurements and pricing.
- VAT (17.5%) is calculated on the frontend, not stored -- keeps the source of truth clean.
- RLS: authenticated users can CRUD their own quotes.

## Quote Page UI Flow

```text
/quote (protected)
  ├── Quote List (dashboard of saved quotes)
  │     └── Click to view/edit/download
  └── New Quote
        ├─ Step 1: Client Details
        │    Name, Email, Phone, Address, Notes
        ├─ Step 2: Line Items (repeatable)
        │    Service Type (dropdown) → Description
        │    Location (e.g. "Master Bedroom Window 1")
        │    Width × Height × Return/Thickness (in inches or cm)
        │    Fabric (dropdown with TBD option)
        │    Quantity, Unit Price, Labour Cost
        │    Per-item subtotal shown
        └─ Step 3: Review & Download
             Summary table with all items
             Subtotal, VAT (17.5%), Grand Total
             Save to DB + Download as Excel
```

## Excel Export

We will use the **SheetJS (xlsx)** library on the client side to generate `.xlsx` files. The Excel output will include:
- Company header (Capricorn Drapery, address, phone, email)
- Quote number and date
- Client details
- Itemized table: Service, Description, Location, Dimensions, Fabric, Qty, Unit Price, Labour, Line Total
- Subtotal, VAT (17.5%), Grand Total

## Implementation Steps

1. **Database migration** -- Create `quotes` and `quote_items` tables with RLS policies for authenticated users.
2. **Authentication** -- Add login/signup pages, protect `/quote` route, add "Get Quote" link to navigation.
3. **Quote form page** -- Multi-section form with client details and dynamic line items.
4. **Quote list/dashboard** -- View, edit, and re-download saved quotes.
5. **Excel export** -- Client-side `.xlsx` generation using SheetJS with your branded template layout.

## What This Does NOT Include (can be added later)

- Predefined pricing tiers per service type (currently manual entry)
- A fabric price database (fabric costs vary, so manual for now)
- PDF export (Excel only for now, PDF can be added)
- Client-facing quote view/approval portal

