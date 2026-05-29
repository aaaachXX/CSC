-- Restore the table-level INSERT grants that public/anon needs to be
-- able to submit the public forms. RLS policies alone are not enough --
-- Postgres requires the underlying GRANT before RLS is even consulted.

GRANT INSERT ON public.registrations TO anon, authenticated;
GRANT INSERT ON public.team_applications TO anon, authenticated;

-- contact_submissions already works, but ensure parity for safety
GRANT INSERT ON public.contact_submissions TO anon, authenticated;

-- Admin pages need SELECT/UPDATE/DELETE for authenticated users; RLS
-- still restricts those to admins only.
GRANT SELECT, UPDATE, DELETE ON public.registrations TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.team_applications TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_submissions TO authenticated;