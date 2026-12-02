CREATE INDEX idx_books_created_at ON books(created_at);
CREATE INDEX idx_books_category_id ON books(category_id);
CREATE INDEX idx_book_copies_status ON book_copies(status);
