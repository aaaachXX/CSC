
DROP VIEW IF EXISTS public.challenges_public;
DROP VIEW IF EXISTS public.leaderboard;

-- Column-level SELECT for approved students: every column EXCEPT flag.
GRANT SELECT (id, title, description, category, difficulty, points, hint, content, published, sort_order, created_at, updated_at)
  ON public.challenges TO authenticated;

-- Allow approved students to read challenge rows (RLS row-level)
CREATE POLICY "Approved students read challenges"
  ON public.challenges
  FOR SELECT TO authenticated
  USING (
    published = true
    AND EXISTS (SELECT 1 FROM public.student_profiles sp WHERE sp.user_id = auth.uid() AND sp.status = 'approved')
  );

CREATE VIEW public.challenges_public
WITH (security_invoker = true) AS
SELECT id, title, description, category, difficulty, points, hint, content, sort_order, created_at
FROM public.challenges
WHERE published = true;

GRANT SELECT ON public.challenges_public TO authenticated;

CREATE VIEW public.leaderboard
WITH (security_invoker = true) AS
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
