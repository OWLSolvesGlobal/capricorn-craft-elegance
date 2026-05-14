
-- Drop overly permissive storage policies
DROP POLICY IF EXISTS "Authenticated users can delete quote images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update quote images" ON storage.objects;
DROP POLICY IF EXISTS "Public can view quote images" ON storage.objects;

-- Owner-scoped delete/update
CREATE POLICY "Users can delete own quote images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'quote-images' AND owner = auth.uid());

CREATE POLICY "Users can update own quote images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'quote-images' AND owner = auth.uid());

-- Restrict listing/SELECT to authenticated only (public URLs still work because bucket is public)
CREATE POLICY "Authenticated users can view quote images"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'quote-images');

-- Restrict SECURITY DEFINER function execution
REVOKE EXECUTE ON FUNCTION public.generate_quote_number() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.generate_quote_number() TO authenticated;
