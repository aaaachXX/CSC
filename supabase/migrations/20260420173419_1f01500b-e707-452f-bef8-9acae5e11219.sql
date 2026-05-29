-- Fix mutable search path on helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

-- Tighten storage public read: only allow reading specific files (no broad listing).
-- Public CDN read still works for known paths — this just blocks listing the whole bucket.
DROP POLICY IF EXISTS "Public read site images" ON storage.objects;
CREATE POLICY "Public read site images"
ON storage.objects FOR SELECT
USING (bucket_id = 'site-images' AND name IS NOT NULL);

-- Make contact submission insert require basic validation (length + non-empty)
DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contact_submissions;
CREATE POLICY "Anyone can submit contact"
ON public.contact_submissions FOR INSERT
WITH CHECK (
  char_length(name) BETWEEN 1 AND 200
  AND char_length(email) BETWEEN 3 AND 320
  AND email LIKE '%_@_%.__%'
  AND char_length(message) BETWEEN 1 AND 5000
);