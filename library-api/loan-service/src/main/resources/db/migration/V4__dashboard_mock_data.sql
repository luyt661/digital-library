-- Seed mock loans for dashboard
INSERT INTO loans (loan_id, member_id, borrowed_at, status, total_items, created_by, idempotency_key, created_at, updated_at, approved_by, approved_at) VALUES 
(1, 1, NOW() - INTERVAL '10 days', 'ACTIVE', 2, 'admin', 'loan-1', NOW() - INTERVAL '10 days', NOW(), 'admin', NOW() - INTERVAL '10 days'),
(2, 2, NOW() - INTERVAL '5 days', 'ACTIVE', 1, 'member1', 'loan-2', NOW() - INTERVAL '5 days', NOW(), 'admin', NOW() - INTERVAL '5 days'),
(3, 3, NOW() - INTERVAL '1 days', 'ACTIVE', 1, 'member2', 'loan-3', NOW() - INTERVAL '1 days', NOW(), 'admin', NOW() - INTERVAL '1 days'),
(4, 4, NOW(), 'ACTIVE', 3, 'member3', 'loan-4', NOW(), NOW(), NULL, NULL),
(5, 5, NOW() - INTERVAL '20 days', 'COMPLETED', 1, 'member4', 'loan-5', NOW() - INTERVAL '20 days', NOW() - INTERVAL '2 days', 'admin', NOW() - INTERVAL '20 days');

SELECT setval('loans_loan_id_seq', 5);

INSERT INTO loan_items (loan_item_id, loan_id, book_id, copy_id, book_type, borrowed_at, due_at, returned_at, status, renewal_count, version, created_at, updated_at) VALUES 
(1, 1, 1, 1, 'PHYSICAL', NOW() - INTERVAL '10 days', NOW() - INTERVAL '3 days', NULL, 'OVERDUE', 0, 1, NOW() - INTERVAL '10 days', NOW()),
(2, 1, 2, 3, 'PHYSICAL', NOW() - INTERVAL '10 days', NOW() + INTERVAL '4 days', NULL, 'ON_LOAN', 1, 1, NOW() - INTERVAL '10 days', NOW()),
(3, 2, 3, 5, 'PHYSICAL', NOW() - INTERVAL '5 days', NOW() + INTERVAL '9 days', NULL, 'ON_LOAN', 0, 1, NOW() - INTERVAL '5 days', NOW()),
(4, 3, 4, 7, 'PHYSICAL', NOW() - INTERVAL '1 days', NOW() + INTERVAL '13 days', NULL, 'ON_LOAN', 0, 1, NOW() - INTERVAL '1 days', NOW()),
(5, 4, 5, 9, 'PHYSICAL', NULL, NULL, NULL, 'PENDING', 0, 1, NOW(), NOW()),
(6, 4, 6, 11, 'PHYSICAL', NULL, NULL, NULL, 'PENDING', 0, 1, NOW(), NOW()),
(7, 4, 7, 13, 'PHYSICAL', NULL, NULL, NULL, 'PENDING', 0, 1, NOW(), NOW()),
(8, 5, 8, 15, 'PHYSICAL', NOW() - INTERVAL '20 days', NOW() - INTERVAL '6 days', NOW(), 'RETURNED', 0, 1, NOW() - INTERVAL '20 days', NOW());

SELECT setval('loan_items_loan_item_id_seq', 8);
