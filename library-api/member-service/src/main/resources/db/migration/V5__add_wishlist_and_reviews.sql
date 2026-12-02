CREATE TABLE member_wishlist (
    wishlist_id SERIAL PRIMARY KEY,
    member_id INT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
    book_id INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_member_wishlist_member_book UNIQUE (member_id, book_id)
);

CREATE INDEX idx_member_wishlist_member_id ON member_wishlist(member_id);

CREATE TABLE book_reviews (
    review_id SERIAL PRIMARY KEY,
    member_id INT NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
    book_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_book_reviews_member_book UNIQUE (member_id, book_id)
);

CREATE INDEX idx_book_reviews_book_created
    ON book_reviews(book_id, created_at DESC);
