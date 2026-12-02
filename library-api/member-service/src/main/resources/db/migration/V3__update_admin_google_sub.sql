UPDATE members
SET google_sub = NULL
WHERE email = '${seed_admin_email}';
