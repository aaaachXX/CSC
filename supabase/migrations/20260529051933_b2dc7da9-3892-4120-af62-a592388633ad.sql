
-- ============ EVENTS ============
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  location text,
  event_date timestamptz,
  max_participants integer,
  registration_open boolean NOT NULL DEFAULT true,
  cover_image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.events TO anon;
GRANT SELECT ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read events" ON public.events
  FOR SELECT TO public USING (true);

CREATE POLICY "Admins write events" ON public.events
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER events_updated_at BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ EVENT REGISTRATIONS ============
CREATE TABLE public.event_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id)
);

GRANT SELECT, INSERT, DELETE ON public.event_registrations TO authenticated;
GRANT ALL ON public.event_registrations TO service_role;

ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own event regs" ON public.event_registrations
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins view all event regs" ON public.event_registrations
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Students register self" ON public.event_registrations
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.student_profiles sp
            WHERE sp.user_id = auth.uid() AND sp.status = 'approved')
  );

CREATE POLICY "Students unregister self" ON public.event_registrations
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins delete event regs" ON public.event_registrations
  FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- ============ ANNOUNCEMENTS ============
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  pinned boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved students read announcements" ON public.announcements
  FOR SELECT TO authenticated USING (
    published = true AND
    EXISTS (SELECT 1 FROM public.student_profiles sp
            WHERE sp.user_id = auth.uid() AND sp.status = 'approved')
  );

CREATE POLICY "Admins read all announcements" ON public.announcements
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins write announcements" ON public.announcements
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER announcements_updated_at BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ CERTIFICATES ============
CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  file_path text NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own certs" ON public.certificates
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Admins view all certs" ON public.certificates
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins write certs" ON public.certificates
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- ============ CERTIFICATES STORAGE BUCKET ============
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificates', 'certificates', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Students read own certificate files" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'certificates' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Admins read all certificate files" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'certificates' AND has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins upload certificate files" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'certificates' AND has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins update certificate files" ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'certificates' AND has_role(auth.uid(), 'admin'::app_role)
  );

CREATE POLICY "Admins delete certificate files" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'certificates' AND has_role(auth.uid(), 'admin'::app_role)
  );
