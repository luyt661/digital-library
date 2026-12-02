CREATE INDEX idx_loan_items_trending
    ON loan_items (borrowed_at DESC, book_id)
    WHERE borrowed_at IS NOT NULL
      AND status NOT IN ('PENDING', 'CANCELLED');
