-- Restrict admin-only policies to the 'authenticated' role so unauthenticated
-- requests are short-circuited by Postgres before has_role() is even evaluated.

-- registrations
DROP POLICY IF EXISTS "Admins can view registrations" ON public.registrations;
DROP POLICY IF EXISTS "Admins can update registrations" ON public.registrations;
DROP POLICY IF EXISTS "Admins can delete registrations" ON public.registrations;

CREATE POLICY "Admins can view registrations"
ON public.registrations FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update registrations"
ON public.registrations FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete registrations"
ON public.registrations FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- team_applications
DROP POLICY IF EXISTS "Admins can view team applications" ON public.team_applications;
DROP POLICY IF EXISTS "Admins can update team applications" ON public.team_applications;
DROP POLICY IF EXISTS "Admins can delete team applications" ON public.team_applications;

CREATE POLICY "Admins can view team applications"
ON public.team_applications FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update team applications"
ON public.team_applications FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete team applications"
ON public.team_applications FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));