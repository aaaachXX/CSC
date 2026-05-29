
-- CHALLENGES
CREATE TABLE public.challenges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'misc',
  difficulty TEXT NOT NULL DEFAULT 'easy',
  points INTEGER NOT NULL DEFAULT 100,
  flag TEXT NOT NULL,
  hint TEXT,
  content TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.challenges TO service_role;
-- Note: NO grants to anon/authenticated — students must use the safe view + RPC.
-- Admins use the table via RLS policy below (authenticated role has no table grant,
-- so we grant table privileges only to admins indirectly through service_role + admin RPC paths…
-- Actually PostgREST needs the role grant. Grant authenticated, then RLS gates rows.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.challenges TO authenticated;

ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage challenges" ON public.challenges
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE TRIGGER challenges_updated_at BEFORE UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Safe view (no flag column) for students
CREATE VIEW public.challenges_public AS
SELECT id, title, description, category, difficulty, points, hint, content, sort_order, created_at
FROM public.challenges
WHERE published = true;

GRANT SELECT ON public.challenges_public TO authenticated;

-- SOLVES
CREATE TABLE public.challenge_solves (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  solved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, challenge_id)
);

GRANT SELECT ON public.challenge_solves TO authenticated;
GRANT ALL ON public.challenge_solves TO service_role;

ALTER TABLE public.challenge_solves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own solves" ON public.challenge_solves
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Approved students view all solves" ON public.challenge_solves
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM student_profiles sp WHERE sp.user_id = auth.uid() AND sp.status = 'approved')
  );
CREATE POLICY "Admins manage solves" ON public.challenge_solves
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

-- Leaderboard view
CREATE VIEW public.leaderboard AS
SELECT
  sp.user_id,
  COALESCE(NULLIF(sp.full_name, ''), 'Anonymous') AS full_name,
  COALESCE(SUM(cs.points), 0)::INTEGER AS total_points,
  COUNT(cs.id)::INTEGER AS solves
FROM public.student_profiles sp
LEFT JOIN public.challenge_solves cs ON cs.user_id = sp.user_id
WHERE sp.status = 'approved'
GROUP BY sp.user_id, sp.full_name;

GRANT SELECT ON public.leaderboard TO authenticated;

-- Submit flag RPC
CREATE OR REPLACE FUNCTION public.submit_flag(_challenge_id UUID, _submission TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c RECORD;
  uid UUID := auth.uid();
  existing RECORD;
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Not authenticated');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.student_profiles WHERE user_id = uid AND status = 'approved') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Account not approved');
  END IF;

  SELECT * INTO c FROM public.challenges WHERE id = _challenge_id AND published = true;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Challenge not found');
  END IF;

  SELECT * INTO existing FROM public.challenge_solves WHERE user_id = uid AND challenge_id = _challenge_id;
  IF FOUND THEN
    RETURN jsonb_build_object('ok', true, 'already_solved', true, 'points', existing.points);
  END IF;

  IF lower(btrim(_submission)) = lower(btrim(c.flag)) THEN
    INSERT INTO public.challenge_solves (user_id, challenge_id, points)
    VALUES (uid, _challenge_id, c.points);
    RETURN jsonb_build_object('ok', true, 'correct', true, 'points', c.points);
  ELSE
    RETURN jsonb_build_object('ok', true, 'correct', false);
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.submit_flag(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_flag(UUID, TEXT) TO authenticated;
