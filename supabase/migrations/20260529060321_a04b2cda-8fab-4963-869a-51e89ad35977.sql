
ALTER TABLE public.user_roles
  ADD COLUMN IF NOT EXISTS areas text[] NOT NULL DEFAULT '{}';

CREATE OR REPLACE FUNCTION public.can_access_area(_user_id uuid, _area text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        role = 'admin'::app_role
        OR (role = 'core'::app_role AND (_area = ANY(areas) OR 'all' = ANY(areas)))
      )
  )
$$;
