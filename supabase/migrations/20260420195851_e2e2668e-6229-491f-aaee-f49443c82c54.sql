DROP TRIGGER IF EXISTS validate_registration_before_insert ON public.registrations;
DROP TRIGGER IF EXISTS validate_team_application ON public.team_applications;
DROP TRIGGER IF EXISTS validate_team_application_before_insert ON public.team_applications;
DROP FUNCTION IF EXISTS public.validate_registration() CASCADE;

DROP POLICY IF EXISTS "Anyone can submit a registration" ON public.registrations;
CREATE POLICY "Anyone can submit a registration"
ON public.registrations
FOR INSERT
TO anon, authenticated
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
TO anon, authenticated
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

DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contact_submissions;
CREATE POLICY "Anyone can submit contact"
ON public.contact_submissions
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(name) BETWEEN 1 AND 200
  AND char_length(email) BETWEEN 3 AND 320
  AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(message) BETWEEN 1 AND 5000
);