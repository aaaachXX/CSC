CREATE OR REPLACE FUNCTION public.validate_public_submission()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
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
    IF NEW.answers IS NOT NULL AND pg_column_size(NEW.answers) > 51200 THEN
      RAISE EXCEPTION 'answers payload too large';
    END IF;
  END IF;

  -- contact message
  IF TG_TABLE_NAME = 'contact_submissions' THEN
    IF NEW.message IS NULL OR char_length(NEW.message) < 1 OR char_length(NEW.message) > 5000 THEN
      RAISE EXCEPTION 'invalid message';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

ALTER TABLE public.registrations
  DROP CONSTRAINT IF EXISTS answers_size_limit,
  ADD CONSTRAINT answers_size_limit CHECK (pg_column_size(answers) < 51200);

ALTER TABLE public.team_applications
  DROP CONSTRAINT IF EXISTS answers_size_limit,
  ADD CONSTRAINT answers_size_limit CHECK (pg_column_size(answers) < 51200);