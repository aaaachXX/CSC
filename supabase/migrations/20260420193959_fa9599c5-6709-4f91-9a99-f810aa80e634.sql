-- Replace the always-true INSERT policies on public form tables with
-- field-validation checks (mirroring contact_submissions).

DROP POLICY IF EXISTS "Anyone can submit a registration" ON public.registrations;
CREATE POLICY "Anyone can submit a registration"
ON public.registrations
FOR INSERT
TO public
WITH CHECK (
  char_length(full_name) BETWEEN 2 AND 100
  AND char_length(email) BETWEEN 3 AND 320
  AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(phone) BETWEEN 7 AND 20
  AND (college IS NULL OR char_length(college) <= 200)
  AND (branch IS NULL OR char_length(branch) <= 100)
  AND (year IS NULL OR char_length(year) <= 20)
  AND (interest IS NULL OR char_length(interest) <= 200)
  AND (message IS NULL OR char_length(message) <= 2000)
);

DROP POLICY IF EXISTS "Anyone can submit a team application" ON public.team_applications;
CREATE POLICY "Anyone can submit a team application"
ON public.team_applications
FOR INSERT
TO public
WITH CHECK (
  char_length(full_name) BETWEEN 2 AND 100
  AND char_length(email) BETWEEN 3 AND 320
  AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(phone) BETWEEN 7 AND 20
  AND (college IS NULL OR char_length(college) <= 200)
  AND (branch IS NULL OR char_length(branch) <= 100)
  AND (year IS NULL OR char_length(year) <= 20)
  AND (interest IS NULL OR char_length(interest) <= 200)
  AND (message IS NULL OR char_length(message) <= 2000)
);