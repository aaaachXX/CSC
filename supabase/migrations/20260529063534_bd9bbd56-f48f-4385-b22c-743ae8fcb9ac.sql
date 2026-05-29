-- Make gallery and site-images buckets private
UPDATE storage.buckets SET public = false WHERE id IN ('site-images', 'gallery');

-- Drop any prior permissive anon policies for these buckets if they exist (best-effort)
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT polname FROM pg_policy p
    JOIN pg_class c ON c.oid = p.polrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname='storage' AND c.relname='objects'
      AND polname IN (
        'Public can read site-images',
        'Public can read gallery',
        'Anyone can read site-images',
        'Anyone can read gallery',
        'site-images public read',
        'gallery public read'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.polname);
  END LOOP;
END $$;

-- Allow admins and core members to upload/update/delete in these buckets
DROP POLICY IF EXISTS "Admins manage site-images" ON storage.objects;
CREATE POLICY "Admins manage site-images"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id IN ('site-images','gallery')
  AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'core'))
)
WITH CHECK (
  bucket_id IN ('site-images','gallery')
  AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'core'))
);
