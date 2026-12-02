ALTER TABLE books ADD COLUMN cover_image VARCHAR(500);

-- Update mock data with local cover images
UPDATE books SET cover_image = '/covers/1.jpg' WHERE book_id = 1;
UPDATE books SET cover_image = '/covers/2.jpg' WHERE book_id = 2;
UPDATE books SET cover_image = '/covers/3.jpg' WHERE book_id = 3;
UPDATE books SET cover_image = '/covers/4.jpg' WHERE book_id = 4;
UPDATE books SET cover_image = '/covers/5.jpg' WHERE book_id = 5;
UPDATE books SET cover_image = '/covers/6.jpg' WHERE book_id = 6;
UPDATE books SET cover_image = '/covers/7.jpg' WHERE book_id = 7;
UPDATE books SET cover_image = '/covers/8.jpg' WHERE book_id = 8;
UPDATE books SET cover_image = '/covers/9.jpg' WHERE book_id = 9;
UPDATE books SET cover_image = '/covers/10.jpg' WHERE book_id = 10;
