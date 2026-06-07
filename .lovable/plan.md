## Goal

Turn the staff login area into a one-stop workspace: land on a Sheet-backed Dashboard, create Quotes / Invoices / Receipts in-app, persist them in Lovable Cloud, and mirror every save to the Google Sheet so the existing reporting workflow keeps working.

## Architecture

```text
              ┌──────────────────────────────────────┐
              │   Staff browser (React, /dashboard)  │
              └──────────────┬───────────────────────┘
                             │  authed REST
              ┌──────────────▼───────────────────────┐
              │  Lovable Cloud (Supabase)            │
              │  • quotes / quote_items (existing)   │
              │  • invoices / invoice_items (new)    │
              │  • receipts (new)                    │
              └──────┬─────────────────────┬─────────┘
                     │                     │ after-save trigger via edge fn
                     │ reads               ▼
              ┌──────▼──────┐      ┌────────────────────────────┐
              │ sheets-read │      │ sheets-write (new edge fn) │
              │ (existing)  │      │  appends/updates Quotes,   │
              └─────────────┘      │  Invoices, Receipts tabs   │
                                   └────────────────────────────┘
                                                │
                                                ▼
                                      Google Sheets connector
                                      (values:append / batchUpdate)
```

Supabase remains the source of truth. After every successful insert/update, the client calls the new `sheets-write` edge function which mirrors the row to the matching tab. If the Sheet write fails we surface a toast but the DB record is kept (we add a `sheet_synced_at` column so a future retry button is trivial).

## Numbering

Confirmed format: `CD-Q-YYYYMMDD-XXX`, `CD-I-YYYYMMDD-XXX`, `CD-R-YYYYMMDD-XXX`.

- Existing `generate_quote_number()` returns `CD-YYYYMMDD-XXX`. We update it to emit `CD-Q-…` and add sibling functions `generate_invoice_number()` and `generate_receipt_number()` that scan their respective tables.
- Existing quote rows keep their `CD-YYYYMMDD-XXX` values (no rewrite); only new ones use the new prefix. This is non-breaking because numbers are free-form text.

## Database changes (one migration)

1. `invoices` — `id`, `user_id`, `invoice_number` (unique), `quote_id` (nullable FK to quotes), `client_name`, `client_email`, `client_phone`, `client_address`, `date_issued`, `due_date`, `status` (`unpaid`/`partial`/`paid`/`overdue`), `notes`, `sheet_synced_at`, timestamps.
2. `invoice_items` — copy of `quote_items` shape (so we can carry line detail when converting from a quote).
3. `receipts` — `id`, `user_id`, `receipt_number` (unique), `invoice_id` (FK), `client_name`, `date`, `amount_received`, `method` (`cash`/`cheque`/`transfer`/`card`), `notes`, `sheet_synced_at`, timestamps.
4. New SQL functions `generate_invoice_number()` and `generate_receipt_number()`; update `generate_quote_number()` to the `CD-Q-` prefix.
5. RLS: `user_id = auth.uid()` policies on all three new tables (same pattern as `quotes`); GRANTs to `authenticated` and `service_role`.

No schema changes to existing `quotes` / `quote_items` other than adding `sheet_synced_at` column.

## Frontend changes

- **Login redirect** → `/dashboard` (currently goes to `/quotes`). Auth context unchanged.
- **Dashboard (`/dashboard`)** — already exists; we add a "New Quote" primary action button in the header and a small "Sync status" indicator (counts rows pending Sheet mirror).
- **Top nav for staff area** — small header with Dashboard / Quotes / Invoices / Receipts / Clients links plus user menu. Renders on every authed route.
- **QuoteView (`/quotes/:id`)** — add two buttons:
  - "Convert to Invoice" → opens `/invoices/new?from=:quoteId` pre-filled (client + line items + totals copied; due date defaults to +14 days).
  - Disabled if an invoice already references this quote.
- **Invoices**
  - `/invoices` — list view (mirrors `QuoteList`).
  - `/invoices/new` and `/invoices/:id` — form mirroring `QuoteForm` with extra fields: `Date Issued`, `Due Date`, `Amount Paid`, `Status`. Line items reused from `LineItemCard`.
  - `/invoices/:id` view page with PDF export (same renderer style as quotes) and "Record receipt" button.
- **Receipts**
  - `/receipts` — list view.
  - `/receipts/new?from=:invoiceId` — small form: amount, date, method, notes. Status on parent invoice auto-updates (paid / partial) via a tiny client-side calc on save.
  - `/receipts/:id` view page with PDF export.
- **Client detail (`/clients/:name`)** — already exists from Sheet read; no change.

## Sheet mirroring (`sheets-write` edge function)

POST endpoint, JWT-protected. Body: `{ kind: 'quote'|'invoice'|'receipt', op: 'append'|'update', row: {…} }`.

- Maps DB record → row array matching the agreed column order for that tab (see plan from earlier session: `Quotes`, `Invoices`, `Receipts`).
- `append` → calls `values:append` on the target tab.
- `update` → looks up the row by primary number (`Quote Number` / `Invoice Number` / `Receipt Number`) via `values.get` on column A, then `values.update` on that row.
- On success, the client patches `sheet_synced_at = now()` on the DB row.

The `sheets-read` function gets a 60s in-memory cache invalidator triggered by `sheets-write` so the dashboard reflects new rows immediately after creation.

## Google Sheet structure (recap, no change from prior plan)

Three tabs with the exact headers from `.lovable/plan.md` (Quotes / Invoices / Receipts). Confirm those headers exist in the live sheet before mirroring goes live; if any column is missing the write call will fail with a clear error.

## Out of scope

- Editing in-Sheet rows from outside the app (admins still edit historic rows directly in Sheets).
- Email sending (Resend wiring) — can be added later as a "Send" button per document.
- Multi-currency.
- Migrating existing `CD-YYYYMMDD-XXX` quote numbers to the new `CD-Q-` prefix.

## Build order

1. Migration: new tables, RLS, numbering functions, `sheet_synced_at`.
2. `sheets-write` edge function + cache invalidation hook in `sheets-read`.
3. Login redirect → `/dashboard`; staff top nav component.
4. Invoices CRUD (list + form + view + PDF + mirror).
5. Quote → Invoice converter.
6. Receipts CRUD (form + view + PDF + mirror + invoice status update).
7. QA: create one quote → convert → record receipt → confirm all three tabs in Sheet update.
