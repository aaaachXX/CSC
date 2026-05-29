DELETE FROM public.registrations WHERE email IN ('good@example.com','ok@example.com','cleanup@example.com','xss@test.com','sqli@test.com','valid@example.com');
DELETE FROM public.team_applications WHERE email IN ('good@example.com','ok@example.com');
DELETE FROM public.contact_submissions WHERE email = 'good@example.com';