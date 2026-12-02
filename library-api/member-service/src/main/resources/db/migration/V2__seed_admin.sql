INSERT INTO members (membership_number, email, role, status, google_sub) 
VALUES ('MEM-ADMIN-01', '${seed_admin_email}', 'ADMIN', 'ACTIVE', 'seed-admin-google-sub');

INSERT INTO member_profiles (member_id, full_name)
VALUES ((SELECT member_id FROM members WHERE email = '${seed_admin_email}'), 'System Administrator');
