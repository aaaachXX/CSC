-- Team applications (separate from registrations)
CREATE TABLE public.team_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  college text,
  branch text,
  year text,
  interest text,
  message text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.team_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a team application"
  ON public.team_applications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view team applications"
  ON public.team_applications FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update team applications"
  ON public.team_applications FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete team applications"
  ON public.team_applications FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER validate_team_application
  BEFORE INSERT OR UPDATE ON public.team_applications
  FOR EACH ROW EXECUTE FUNCTION public.validate_registration();

-- Seed editable form templates
INSERT INTO public.site_content (key, value) VALUES
('register_form', jsonb_build_object(
  'eyebrow', '// JOIN THE CSC',
  'title_line1', 'Register',
  'title_line2', 'Now',
  'description', 'Fill the form below and our team will get back to you with onboarding details.',
  'submit_label', 'Submit Registration',
  'success_title', 'You''re on the list!',
  'success_message', 'Thanks for registering with the Cyber Shield Center. We''ll reach out to you shortly.',
  'footer_note', 'By submitting, you agree to be contacted by the Cyber Shield Center team.',
  'interest_label', 'AREA OF INTEREST',
  'interests', jsonb_build_array('Ethical Hacking','Network Defense','Web Security','CTF & Challenges','Digital Forensics','General'),
  'show_college', true,
  'show_branch', true,
  'show_year', true,
  'show_interest', true,
  'show_message', true,
  'status', 'open',
  'closed_message', 'Registrations are currently closed. Please check back soon.'
)),
('joinus_form', jsonb_build_object(
  'eyebrow', '// JOIN THE CORE TEAM',
  'title_line1', 'Join the',
  'title_line2', 'CSC Team',
  'description', 'Apply to become part of the core team driving the Cyber Shield Center forward.',
  'submit_label', 'Submit Application',
  'success_title', 'Application received!',
  'success_message', 'Thanks for applying to join the CSC core team. We''ll review your application and get in touch.',
  'footer_note', 'By submitting, you agree to be contacted by the Cyber Shield Center team.',
  'interest_label', 'PREFERRED ROLE / DOMAIN',
  'interests', jsonb_build_array('Technical Lead','Content & Research','Events & Outreach','Design','CTF Coordinator','General'),
  'show_college', true,
  'show_branch', true,
  'show_year', true,
  'show_interest', true,
  'show_message', true,
  'status', 'open',
  'closed_message', 'Applications are currently closed. Please check back soon.'
))
ON CONFLICT (key) DO NOTHING;