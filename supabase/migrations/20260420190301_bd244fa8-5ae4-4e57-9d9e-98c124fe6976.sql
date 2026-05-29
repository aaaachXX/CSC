-- Registrations table
CREATE TABLE public.registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  college TEXT,
  branch TEXT,
  year TEXT,
  interest TEXT,
  message TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a registration
CREATE POLICY "Anyone can submit a registration"
ON public.registrations
FOR INSERT
WITH CHECK (true);

-- Only admins can view registrations
CREATE POLICY "Admins can view registrations"
ON public.registrations
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can update registrations (e.g. mark as read)
CREATE POLICY "Admins can update registrations"
ON public.registrations
FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- Only admins can delete registrations
CREATE POLICY "Admins can delete registrations"
ON public.registrations
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Length validation trigger
CREATE OR REPLACE FUNCTION public.validate_registration()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF length(NEW.full_name) > 100 OR length(NEW.full_name) < 2 THEN
    RAISE EXCEPTION 'full_name must be between 2 and 100 characters';
  END IF;
  IF length(NEW.email) > 255 OR NEW.email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid email';
  END IF;
  IF length(NEW.phone) < 7 OR length(NEW.phone) > 20 THEN
    RAISE EXCEPTION 'invalid phone';
  END IF;
  IF NEW.message IS NOT NULL AND length(NEW.message) > 1000 THEN
    RAISE EXCEPTION 'message too long';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_registration_before_insert
BEFORE INSERT OR UPDATE ON public.registrations
FOR EACH ROW EXECUTE FUNCTION public.validate_registration();

-- Update hero CTA
UPDATE public.site_content
SET value = jsonb_set(jsonb_set(value, '{cta_primary_label}', '"Register Now"'), '{cta_primary_href}', '"/register"')
WHERE key = 'hero';