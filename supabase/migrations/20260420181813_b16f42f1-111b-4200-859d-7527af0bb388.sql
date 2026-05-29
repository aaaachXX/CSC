ALTER TABLE public.administration_members
ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'leadership';

CREATE INDEX IF NOT EXISTS idx_administration_members_category
ON public.administration_members(category, sort_order);