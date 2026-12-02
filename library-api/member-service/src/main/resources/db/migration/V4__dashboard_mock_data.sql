INSERT INTO members (membership_number, email, role, status) VALUES 
('MEM-002', 'member1@example.com', 'MEMBER', 'ACTIVE'),
('MEM-003', 'member2@example.com', 'MEMBER', 'ACTIVE'),
('MEM-004', 'member3@example.com', 'MEMBER', 'ACTIVE'),
('MEM-005', 'member4@example.com', 'MEMBER', 'INACTIVE'),
('MEM-006', 'member5@example.com', 'MEMBER', 'ACTIVE');

INSERT INTO member_profiles (member_id, full_name, phone) VALUES 
((SELECT member_id FROM members WHERE email = 'member1@example.com'), 'Alice Smith', '1234567890'),
((SELECT member_id FROM members WHERE email = 'member2@example.com'), 'Bob Johnson', '0987654321'),
((SELECT member_id FROM members WHERE email = 'member3@example.com'), 'Charlie Brown', '1112223333'),
((SELECT member_id FROM members WHERE email = 'member4@example.com'), 'Diana Prince', '4445556666'),
((SELECT member_id FROM members WHERE email = 'member5@example.com'), 'Evan Wright', '7778889999');
