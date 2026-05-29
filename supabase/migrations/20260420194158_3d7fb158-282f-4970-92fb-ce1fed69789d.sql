-- Defense-in-depth: an explicit RESTRICTIVE policy on user_roles that
-- blocks every INSERT/UPDATE/DELETE unless the caller is already admin.
-- RESTRICTIVE policies are AND-ed with PERMISSIVE ones, so even if a
-- future change adds a permissive write policy by mistake, this still wins.

DROP POLICY IF EXISTS "Only admins can write roles" ON public.user_roles;
CREATE POLICY "Only admins can write roles"
ON public.user_roles
AS RESTRICTIVE
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));