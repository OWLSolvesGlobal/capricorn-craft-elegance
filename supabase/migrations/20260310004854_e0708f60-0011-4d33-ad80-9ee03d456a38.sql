
-- Create quotes table
CREATE TABLE public.quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  client_name text NOT NULL,
  client_email text DEFAULT '',
  client_phone text DEFAULT '',
  client_address text DEFAULT '',
  quote_number text NOT NULL,
  notes text DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create quote_items table
CREATE TABLE public.quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid REFERENCES public.quotes(id) ON DELETE CASCADE NOT NULL,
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
  sort_order integer NOT NULL DEFAULT 0
);

-- Enable RLS
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;

-- RLS policies for quotes: authenticated users can CRUD their own
CREATE POLICY "Users can view own quotes" ON public.quotes FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own quotes" ON public.quotes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own quotes" ON public.quotes FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own quotes" ON public.quotes FOR DELETE TO authenticated USING (user_id = auth.uid());

-- RLS policies for quote_items: authenticated users can CRUD items belonging to their quotes
CREATE POLICY "Users can view own quote items" ON public.quote_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.quotes WHERE quotes.id = quote_items.quote_id AND quotes.user_id = auth.uid()));
CREATE POLICY "Users can insert own quote items" ON public.quote_items FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.quotes WHERE quotes.id = quote_items.quote_id AND quotes.user_id = auth.uid()));
CREATE POLICY "Users can update own quote items" ON public.quote_items FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.quotes WHERE quotes.id = quote_items.quote_id AND quotes.user_id = auth.uid()));
CREATE POLICY "Users can delete own quote items" ON public.quote_items FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.quotes WHERE quotes.id = quote_items.quote_id AND quotes.user_id = auth.uid()));

-- Function to generate quote numbers
CREATE OR REPLACE FUNCTION public.generate_quote_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  today_str text;
  seq_num integer;
  new_number text;
BEGIN
  today_str := to_char(now(), 'YYYYMMDD');
  SELECT COALESCE(MAX(
    CAST(NULLIF(split_part(quote_number, '-', 3), '') AS integer)
  ), 0) + 1 INTO seq_num
  FROM public.quotes
  WHERE quote_number LIKE 'CD-' || today_str || '-%';
  new_number := 'CD-' || today_str || '-' || lpad(seq_num::text, 3, '0');
  RETURN new_number;
END;
$$;
