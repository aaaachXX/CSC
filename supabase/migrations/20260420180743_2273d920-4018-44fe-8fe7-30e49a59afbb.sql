CREATE TABLE public.administration_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  post TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  photo_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.administration_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read administration"
  ON public.administration_members FOR SELECT
  USING (true);

CREATE POLICY "Admins write administration"
  ON public.administration_members FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_administration_updated_at
  BEFORE UPDATE ON public.administration_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_content (key, value) VALUES
  ('administration', '{"eyebrow":"// ADMINISTRATION","title_line1":"Our","title_line2":"Leadership","description":"Messages from the leadership guiding our cyber security initiative."}'::jsonb)
ON CONFLICT (key) DO NOTHING;