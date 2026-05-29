UPDATE public.site_content
SET value = jsonb_set(
  value,
  '{links}',
  '[
    {"label":"Home","href":"#home"},
    {"label":"About","href":"#","children":[
      {"label":"Overview","href":"/about/overview"},
      {"label":"Administration","href":"/about/administration"}
    ]},
    {"label":"Our Team","href":"#team"},
    {"label":"Roadmap","href":"#roadmap"},
    {"label":"FAQ","href":"#faq"},
    {"label":"Contact","href":"#contact"}
  ]'::jsonb,
  true
),
updated_at = now()
WHERE key = 'navbar';