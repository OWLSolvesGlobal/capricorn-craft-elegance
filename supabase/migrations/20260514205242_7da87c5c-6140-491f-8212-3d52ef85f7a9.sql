UPDATE storage.buckets
SET allowed_mime_types = ARRAY['image/png','image/jpeg','image/webp','image/gif'],
    file_size_limit = 10485760
WHERE id = 'quote-images';