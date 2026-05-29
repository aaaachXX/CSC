INSERT INTO public.site_content (key, value) VALUES (
  'team_cta',
  '{"title":"Ready to Enter the CSC?","description":"Become part of a community that challenges the status quo.","cta_label":"Register Now","cta_href":"#","note":"- Registrations closed"}'::jsonb
) ON CONFLICT (key) DO NOTHING;