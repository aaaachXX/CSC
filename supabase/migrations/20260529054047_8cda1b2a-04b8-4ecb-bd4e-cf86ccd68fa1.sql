
CREATE TABLE public.workshops (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'general',
  level TEXT NOT NULL DEFAULT 'beginner',
  duration TEXT,
  cover_image_url TEXT,
  video_url TEXT,
  resource_url TEXT,
  content TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.workshops TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workshops TO authenticated;
GRANT ALL ON public.workshops TO service_role;

ALTER TABLE public.workshops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published workshops" ON public.workshops
  FOR SELECT USING (published = true OR has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins write workshops" ON public.workshops
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE TRIGGER workshops_updated_at BEFORE UPDATE ON public.workshops
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.workshop_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  workshop_id UUID NOT NULL REFERENCES public.workshops(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT false,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, workshop_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workshop_progress TO authenticated;
GRANT ALL ON public.workshop_progress TO service_role;

ALTER TABLE public.workshop_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own progress" ON public.workshop_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Students upsert own progress" ON public.workshop_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Students update own progress" ON public.workshop_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Students delete own progress" ON public.workshop_progress
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins view all progress" ON public.workshop_progress
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'));
