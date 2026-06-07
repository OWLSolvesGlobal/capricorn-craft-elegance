
-- Update quote numbering to CD-Q-YYYYMMDD-XXX (sequence based on suffix only)
CREATE OR REPLACE FUNCTION public.generate_quote_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  today_str text;
  seq_num integer;
BEGIN
  today_str := to_char(now(), 'YYYYMMDD');
  SELECT COALESCE(MAX(
    CAST(NULLIF(regexp_replace(quote_number, '.*-(\d+)$', '\1'), '') AS integer)
  ), 0) + 1 INTO seq_num
  FROM public.quotes
  WHERE quote_number LIKE 'CD-Q-' || today_str || '-%'
     OR quote_number LIKE 'CD-' || today_str || '-%';
  RETURN 'CD-Q-' || today_str || '-' || lpad(seq_num::text, 3, '0');
END;
$$;

-- Add sheet_synced_at to quotes
ALTER TABLE public.quotes ADD COLUMN IF NOT EXISTS sheet_synced_at timestamptz;

-- =========================
-- INVOICES
-- =========================
CREATE TABLE public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  invoice_number text NOT NULL UNIQUE,
  quote_id uuid REFERENCES public.quotes(id) ON DELETE SET NULL,
  client_name text NOT NULL,
  client_email text DEFAULT '',
  client_phone text DEFAULT '',
  client_address text DEFAULT '',
  date_issued date NOT NULL DEFAULT (now()::date),
  due_date date,
  amount_paid numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'unpaid',
  notes text DEFAULT '',
  sheet_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoices TO authenticated;
GRANT ALL ON public.invoices TO service_role;

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own invoices" ON public.invoices
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own invoices" ON public.invoices
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own invoices" ON public.invoices
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own invoices" ON public.invoices
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- =========================
-- INVOICE ITEMS (mirror quote_items shape)
-- =========================
CREATE TABLE public.invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  service_type text NOT NULL,
  description text DEFAULT '',
  location text DEFAULT '',
  width numeric DEFAULT 0,
  height numeric DEFAULT 0,
  return_thickness numeric DEFAULT 0,
  fabric text DEFAULT 'TBD',
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  labour_cost numeric NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  image_url text
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoice_items TO authenticated;
GRANT ALL ON public.invoice_items TO service_role;

ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own invoice items" ON public.invoice_items
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = auth.uid()
  ));
CREATE POLICY "Users can insert own invoice items" ON public.invoice_items
  FOR INSERT TO authenticated WITH CHECK (EXISTS (
    SELECT 1 FROM public.invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = auth.uid()
  ));
CREATE POLICY "Users can update own invoice items" ON public.invoice_items
  FOR UPDATE TO authenticated USING (EXISTS (
    SELECT 1 FROM public.invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = auth.uid()
  ));
CREATE POLICY "Users can delete own invoice items" ON public.invoice_items
  FOR DELETE TO authenticated USING (EXISTS (
    SELECT 1 FROM public.invoices WHERE invoices.id = invoice_items.invoice_id AND invoices.user_id = auth.uid()
  ));

-- =========================
-- RECEIPTS
-- =========================
CREATE TABLE public.receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  receipt_number text NOT NULL UNIQUE,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE SET NULL,
  client_name text NOT NULL,
  date date NOT NULL DEFAULT (now()::date),
  amount_received numeric NOT NULL DEFAULT 0,
  method text NOT NULL DEFAULT 'cash',
  notes text DEFAULT '',
  sheet_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.receipts TO authenticated;
GRANT ALL ON public.receipts TO service_role;

ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own receipts" ON public.receipts
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own receipts" ON public.receipts
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own receipts" ON public.receipts
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own receipts" ON public.receipts
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- =========================
-- Numbering functions
-- =========================
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  today_str text;
  seq_num integer;
BEGIN
  today_str := to_char(now(), 'YYYYMMDD');
  SELECT COALESCE(MAX(
    CAST(NULLIF(regexp_replace(invoice_number, '.*-(\d+)$', '\1'), '') AS integer)
  ), 0) + 1 INTO seq_num
  FROM public.invoices
  WHERE invoice_number LIKE 'CD-I-' || today_str || '-%';
  RETURN 'CD-I-' || today_str || '-' || lpad(seq_num::text, 3, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_receipt_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  today_str text;
  seq_num integer;
BEGIN
  today_str := to_char(now(), 'YYYYMMDD');
  SELECT COALESCE(MAX(
    CAST(NULLIF(regexp_replace(receipt_number, '.*-(\d+)$', '\1'), '') AS integer)
  ), 0) + 1 INTO seq_num
  FROM public.receipts
  WHERE receipt_number LIKE 'CD-R-' || today_str || '-%';
  RETURN 'CD-R-' || today_str || '-' || lpad(seq_num::text, 3, '0');
END;
$$;

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER trg_invoices_updated_at BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_receipts_updated_at BEFORE UPDATE ON public.receipts
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
