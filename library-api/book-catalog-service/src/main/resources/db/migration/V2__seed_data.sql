INSERT INTO authors (full_name, biography) VALUES 
('J.K. Rowling', 'British author, best known for the Harry Potter series.'),
('George R.R. Martin', 'American novelist and short story writer in the fantasy, horror, and science fiction genres.'),
('J.R.R. Tolkien', 'English writer, poet, philologist, and academic, best known as the author of the high fantasy works The Hobbit and The Lord of the Rings.');

INSERT INTO publishers (name, address) VALUES 
('Bloomsbury', 'London, UK'),
('Bantam Books', 'New York, USA'),
('Allen & Unwin', 'Sydney, Australia');

INSERT INTO categories (name, description, status) VALUES 
('Fantasy', 'Magical and supernatural elements', 'ACTIVE'),
('Science Fiction', 'Imaginative concepts such as advanced science and technology', 'ACTIVE'),
('Adventure', 'Exciting undertaking involving risk and physical danger', 'ACTIVE');

INSERT INTO books (isbn, title, publication_year, language, book_type, author_id, publisher_id, category_id, status) VALUES 
('9780747532699', 'Harry Potter and the Philosophers Stone', 1997, 'English', 'PHYSICAL', 1, 1, 1, 'ACTIVE'),
('9780553103540', 'A Game of Thrones', 1996, 'English', 'PHYSICAL', 2, 2, 1, 'ACTIVE'),
('9780048231390', 'The Fellowship of the Ring', 1954, 'English', 'PHYSICAL', 3, 3, 1, 'ACTIVE'),
('9780747538493', 'Harry Potter and the Chamber of Secrets', 1998, 'English', 'PHYSICAL', 1, 1, 1, 'ACTIVE'),
('9780553108033', 'A Clash of Kings', 1998, 'English', 'PHYSICAL', 2, 2, 1, 'ACTIVE'),
('9780048231406', 'The Two Towers', 1954, 'English', 'PHYSICAL', 3, 3, 1, 'ACTIVE'),
('9780747542155', 'Harry Potter and the Prisoner of Azkaban', 1999, 'English', 'PHYSICAL', 1, 1, 1, 'ACTIVE'),
('9780553106633', 'A Storm of Swords', 2000, 'English', 'PHYSICAL', 2, 2, 1, 'ACTIVE'),
('9780048231413', 'The Return of the King', 1955, 'English', 'PHYSICAL', 3, 3, 1, 'ACTIVE'),
('9780747546245', 'Harry Potter and the Goblet of Fire', 2000, 'English', 'PHYSICAL', 1, 1, 1, 'ACTIVE');

INSERT INTO book_copies (book_id, barcode, shelf_code, status, condition_status) VALUES 
(1, 'BC-1001', 'A1-01', 'AVAILABLE', 'Good'),
(1, 'BC-1002', 'A1-01', 'AVAILABLE', 'New'),
(2, 'BC-2001', 'B2-05', 'ON_LOAN', 'Good'),
(2, 'BC-2002', 'B2-05', 'AVAILABLE', 'Fair'),
(3, 'BC-3001', 'C3-10', 'AVAILABLE', 'Excellent'),
(4, 'BC-4001', 'A1-02', 'AVAILABLE', 'Good'),
(5, 'BC-5001', 'B2-06', 'RESERVED', 'Good'),
(6, 'BC-6001', 'C3-11', 'AVAILABLE', 'New'),
(7, 'BC-7001', 'A1-03', 'LOST', 'N/A'),
(8, 'BC-8001', 'B2-07', 'AVAILABLE', 'Good');

INSERT INTO digital_book_detail (book_id, file_url, file_format, max_concurrent_loans, access_duration_days, download_allowed) VALUES 
(9, 'https://library.local/books/return-of-the-king.pdf', 'PDF', 10, 14, true),
(10, 'https://library.local/books/goblet-of-fire.epub', 'EPUB', 5, 7, false);
