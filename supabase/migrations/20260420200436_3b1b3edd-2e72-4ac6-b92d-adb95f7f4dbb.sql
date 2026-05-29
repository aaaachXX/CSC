-- Roll back the over-restrictive WITH CHECK policies that were silently
-- blocking ALL public form submissions. Move validation back into a
-- BEFORE INSERT trigger (which is known to work) and keep the INSERT
-- policies simple: "anyone may insert".

-- 1. Single shared validation function for all three public form tables.
CREATE OR REPLACE FUNCTION public.validate_public_submission()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- name / full_name
  IF TG_TABLE_NAME = 'contact_submissions' THEN
    IF NEW.name IS NULL OR char_length(NEW.name) < 1 OR char_length(NEW.name) > 200 THEN
      RAISE EXCEPTION 'invalid name';
    END IF;
  ELSE
    IF NEW.full_name IS NULL OR char_length(NEW.full_name) < 2 OR char_length(NEW.full_name) > 100 THEN
      RAISE EXCEPTION 'full_name must be 2-100 characters';
    END IF;
  END IF;

  -- email (required everywhere)
  IF NEW.email IS NULL
     OR char_length(NEW.email) < 3
     OR char_length(NEW.email) > 320
     OR NEW.email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN
    RAISE EXCEPTION 'invalid email';
  END IF;

  -- phone (only on registration / team_applications)
  IF TG_TABLE_NAME IN ('registrations', 'team_applications') THEN
    IF NEW.phone IS NULL OR char_length(NEW.phone) < 7 OR char_length(NEW.phone) > 20 THEN
      RAISE EXCEPTION 'invalid phone';
    END IF;
    IF NEW.college IS NOT NULL AND char_length(NEW.college) > 200 THEN RAISE EXCEPTION 'college too long'; END IF;
    IF NEW.branch  IS NOT NULL AND char_length(NEW.branch)  > 100 THEN RAISE EXCEPTION 'branch too long';  END IF;
    IF NEW.year    IS NOT NULL AND char_length(NEW.year)    > 20  THEN RAISE EXCEPTION 'year too long';    END IF;
    IF NEW.interest IS NOT NULL AND char_length(NEW.interest) > 200 THEN RAISE EXCEPTION 'interest too long'; END IF;
    IF NEW.message IS NOT NULL AND char_length(NEW.message) > 2000 THEN RAISE EXCEPTION 'message too long'; END IF;
  END IF;

  -- contact message
  IF TG_TABLE_NAME = 'contact_submissions' THEN
    IF NEW.message IS NULL OR char_length(NEW.message) < 1 OR char_length(NEW.message) > 5000 THEN
      RAISE EXCEPTION 'invalid message';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- 2. Replace the broken WITH CHECK policies with simple permissive ones.
DROP POLICY IF EXISTS "Anyone can submit a registration" ON public.registrations;
CREATE POLICY "Anyone can submit a registration"
ON public.registrations FOR INSERT TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can submit a team application" ON public.team_applications;
CREATE POLICY "Anyone can submit a team application"
ON public.team_applications FOR INSERT TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can submit contact" ON public.contact_submissions;
CREATE POLICY "Anyone can submit contact"
ON public.contact_submissions FOR INSERT TO anon, authenticated
WITH CHECK (true);

-- 3. Attach the trigger to all three tables.
DROP TRIGGER IF EXISTS validate_registration_before_insert ON public.registrations;
CREATE TRIGGER validate_registration_before_insert
BEFORE INSERT OR UPDATE ON public.registrations
FOR EACH ROW EXECUTE FUNCTION public.validate_public_submission();

DROP TRIGGER IF EXISTS validate_team_application_before_insert ON public.team_applications;
CREATE TRIGGER validate_team_application_before_insert
BEFORE INSERT OR UPDATE ON public.team_applications
FOR EACH ROW EXECUTE FUNCTION public.validate_public_submission();

DROP TRIGGER IF EXISTS validate_contact_before_insert ON public.contact_submissions;
CREATE TRIGGER validate_contact_before_insert
BEFORE INSERT OR UPDATE ON public.contact_submissions
FOR EACH ROW EXECUTE FUNCTION public.validate_public_submission();