
# Google Sheets integration for the staff portal

## Goal
After staff log in, show a dashboard summarising the master Google Sheet (Quotes, Invoices, Receipts) and let them search any client and view all rows tied to that client — without leaving the website.

## Recommended Google Sheet structure

The integration works best if every tab follows a strict, predictable shape. I'd recommend reorganising the sheet into **three tabs** with these exact column headers in **row 1** (header text must match exactly — they become the keys we read in code):

### Tab 1 — `Quotes`
| Column | Notes |
|---|---|
| Quote Number | e.g. `CD-20260607-001`. Primary key. |
| Date | ISO `YYYY-MM-DD` preferred. |
| Client Name | Must match exactly across all 3 tabs (used to join). |
| Client Email | |
| Client Phone | |
| Project / Description | Free text. |
| Subtotal | Number, no currency symbol. |
| VAT (17.5%) | Number. |
| Total | Number. |
| Status | `draft` / `sent` / `accepted` / `declined` / `expired`. |

### Tab 2 — `Invoices`
| Column | Notes |
|---|---|
| Invoice Number | Primary key. |
| Date Issued | |
| Due Date | Used for aging buckets. |
| Quote Number | Optional link back to Quotes tab. |
| Client Name | Must match Quotes tab spelling. |
| Total | Number. |
| Amount Paid | Number; defaults `0`. |
| Balance | Formula: `=Total - Amount Paid`. |
| Status | `unpaid` / `partial` / `paid` / `overdue`. |

### Tab 3 — `Receipts`
| Column | Notes |
|---|---|
| Receipt Number | Primary key. |
| Date | |
| Invoice Number | Links back to Invoices. |
| Client Name | Must match. |
| Amount Received | Number. |
| Method | `cash` / `cheque` / `transfer` / `card`. |

### Rules to make this seamless
- **One header row per tab** (row 1). No merged cells, no banner rows above headers.
- **No blank rows** in the middle of data — they truncate reads.
- **Client Name is the join key.** Pick one canonical spelling per client and stick to it. (We can add a hidden `Clients` tab later if you want a dropdown-validated client list.)
- **Numbers as numbers**, not strings. No "BBD$" prefix in money columns — currency is rendered by the app.
- **Dates as real dates** (Google Sheets date type), not text.
- **Don't rename tabs or columns** once we wire them up. If you need to add a column, append it to the right.

## What gets built in the app

### 1. Connect the Google Sheets connector
Link the workspace's Google account once (you'll click through an OAuth popup). The sheet's owner account is what reads the data. Make sure that account has at least **viewer** access to the sheet.

### 2. Secure backend edge function: `sheets-read`
A single Lovable Cloud edge function does all the reading. The browser never talks to Google directly. Flow per request:
1. Verify the caller is a logged-in staff user (JWT check).
2. Call the Lovable connector gateway: `GET /google_sheets/v4/spreadsheets/{id}/values:batchGet?ranges=Quotes!A:Z&ranges=Invoices!A:Z&ranges=Receipts!A:Z`.
3. Parse each tab into typed records using the header row.
4. Return JSON shaped for the UI.

The spreadsheet ID (`1-ou2-_Y8t6Wsd2dzor8-m-fvAuEGsDGk8eGQJlovS8w`) is stored as a non-secret config value. Results are cached for ~60 seconds in-memory to keep the dashboard snappy.

The function supports three actions via a query parameter:
- `?action=summary` → aggregated KPIs for the dashboard.
- `?action=clients` → distinct client list for the search autocomplete.
- `?action=client&name=...` → all rows for one client across the three tabs.

### 3. New page: `/dashboard` (staff-only)
Added behind `ProtectedRoute`, linked from `/quotes`. Sections:
- **Totals per tab** — cards showing row count + summed Total for Quotes, Invoices, Receipts.
- **Outstanding balances** — sum of unpaid invoice balance + aging buckets (0–30, 31–60, 60+ days) computed from `Due Date` vs today.
- **Recent activity** — latest 10 entries across all three tabs, newest first, with a small icon indicating type.
- **Per-client rollup** — table: client name, # quotes, total quoted, total invoiced, total received, outstanding.
- **Client search bar** at the top with autocomplete from the distinct client list.

### 4. New page: `/clients/:name` (staff-only)
Triggered from search results or rollup table rows. Shows:
- Client header (name, email, phone — pulled from most recent quote).
- Three sub-sections: Quotes, Invoices, Receipts — each a table of that client's rows.
- "Outstanding" badge showing unpaid balance.

### 5. Navigation
Add a "Dashboard" link in the staff header next to "Quotes".

## Privacy & security
- Sheet data never reaches the browser without an authenticated session.
- Edge function rejects requests without a valid Supabase JWT.
- Google credentials live only in the Lovable connector gateway — never in client code, never in the repo.
- No new database tables required.

## What I need from you before building
1. **Confirm the sheet structure above is acceptable** — or tell me which column names differ from what's already there so I match your current layout.
2. **Confirm the sheet is shared** with the Google account you'll use when linking the connector (viewer access is enough).
3. After approval I'll: (a) link the Google Sheets connector, (b) create the edge function, (c) add `/dashboard` and `/clients/:name` pages.

## Out of scope (for now)
- Writing back to the sheet from the website.
- Editing invoices/receipts in-app.
- Email/PDF generation from sheet rows.
Happy to add any of these in a follow-up.
