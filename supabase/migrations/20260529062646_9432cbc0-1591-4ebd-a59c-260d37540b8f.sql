
-- ============================================================
-- 1. registrations & team_applications: add user_id, backfill, tighten RLS
-- ============================================================
ALTER TABLE public.registrations      ADD COLUMN IF NOT EXISTS user_id uuid;
ALTER TABLE public.team_applications  ADD COLUMN IF NOT EXISTS user_id uuid;

CREATE INDEX IF NOT EXISTS idx_registrations_user_id     ON public.registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_team_applications_user_id ON public.team_applications(user_id);

-- Backfill user_id by matching email to student_profiles
UPDATE public.registrations r
   SET user_id = sp.user_id
  FROM public.student_profiles sp
 WHERE r.user_id IS NULL
   AND sp.email IS NOT NULL
   AND lower(sp.email) = lower(r.email);

UPDATE public.team_applications t
   SET user_id = sp.user_id
  FROM public.student_profiles sp
 WHERE t.user_id IS NULL
   AND sp.email IS NOT NULL
   AND lower(sp.email) = lower(t.email);

-- Replace email-based "view own" policies with user_id ownership
DROP POLICY IF EXISTS "Students view own registrations"     ON public.registrations;
DROP POLICY IF EXISTS "Students view own team applications" ON public.team_applications;

CREATE POLICY "Students view own registrations"
  ON public.registrations FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid());

CREATE POLICY "Students view own team applications"
  ON public.team_applications FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid());

-- Restrict the open INSERT so that if user_id is provided it MUST equal auth.uid()
DROP POLICY IF EXISTS "Anyone can submit a registration"      ON public.registrations;
DROP POLICY IF EXISTS "Anyone can submit a team application"  ON public.team_applications;

CREATE POLICY "Anyone can submit a registration"
  ON public.registrations FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());

CREATE POLICY "Anyone can submit a team application"
  ON public.team_applications FOR INSERT TO anon, authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());

-- ============================================================
-- 2. resources storage bucket: make private, scope reads
-- ============================================================
UPDATE storage.buckets SET public = false WHERE id = 'resources';

DROP POLICY IF EXISTS "Public can read resource files" ON storage.objects;

CREATE POLICY "Approved students read resource files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'resources'
    AND (
      public.has_role(auth.uid(), 'admin')
      OR EXISTS (
        SELECT 1 FROM public.student_profiles sp
         WHERE sp.user_id = auth.uid() AND sp.status = 'approved'
      )
    )
  );

-- ============================================================
-- 3. student_profiles: simplify broken UPDATE policy (preserve status guard)
-- ============================================================
DROP POLICY IF EXISTS "Students update own profile" ON public.student_profiles;

CREATE POLICY "Students update own profile"
  ON public.student_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND status = (
      SELECT sp.status FROM public.student_profiles sp WHERE sp.user_id = auth.uid()
    )
  );
