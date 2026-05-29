
-- 1. Add status + email columns
ALTER TABLE public.student_profiles
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS email text;

ALTER TABLE public.student_profiles
  DROP CONSTRAINT IF EXISTS student_profiles_status_check;
ALTER TABLE public.student_profiles
  ADD CONSTRAINT student_profiles_status_check
  CHECK (status IN ('pending','approved','suspended','rejected'));

-- 2. Update the signup trigger to capture email and default status
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.student_profiles (user_id, email, full_name, phone, college, branch, year, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'college', ''),
    COALESCE(NEW.raw_user_meta_data->>'branch', ''),
    COALESCE(NEW.raw_user_meta_data->>'year', ''),
    'pending'
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Backfill email for existing rows
UPDATE public.student_profiles sp
SET email = u.email
FROM auth.users u
WHERE sp.user_id = u.id AND sp.email IS NULL;

-- 3. Admin RLS: update + delete student_profiles
DROP POLICY IF EXISTS "Admins update student profiles" ON public.student_profiles;
CREATE POLICY "Admins update student profiles"
ON public.student_profiles
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins delete student profiles" ON public.student_profiles;
CREATE POLICY "Admins delete student profiles"
ON public.student_profiles
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- 4. Prevent students from changing their own status by overriding update policy
DROP POLICY IF EXISTS "Students update own profile" ON public.student_profiles;
CREATE POLICY "Students update own profile"
ON public.student_profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND NOT has_role(auth.uid(), 'admin'::app_role) IS NULL)
WITH CHECK (
  auth.uid() = user_id
  AND status = (SELECT status FROM public.student_profiles WHERE user_id = auth.uid())
);
