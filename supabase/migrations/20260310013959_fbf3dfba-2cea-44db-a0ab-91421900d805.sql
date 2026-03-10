
-- Add image_url column to quote_items
ALTER TABLE public.quote_items ADD COLUMN image_url text NULL DEFAULT NULL;

-- Create storage bucket for quote images
INSERT INTO storage.buckets (id, name, public) VALUES ('quote-images', 'quote-images', true);

-- Allow authenticated users to upload to quote-images bucket
CREATE POLICY "Authenticated users can upload quote images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'quote-images');

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update quote images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'quote-images');

-- Allow authenticated users to delete their uploads
CREATE POLICY "Authenticated users can delete quote images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'quote-images');

-- Allow public read access for quote images (needed to display in quotes)
CREATE POLICY "Public can view quote images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'quote-images');
