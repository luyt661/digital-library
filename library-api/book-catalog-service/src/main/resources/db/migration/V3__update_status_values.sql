UPDATE book_copies SET status = 'ACTIVE' WHERE status = 'AVAILABLE';
UPDATE book_copies SET status = 'PENDING' WHERE status = 'RESERVED';
UPDATE book_copies SET status = 'INACTIVE' WHERE status = 'ON_LOAN';
