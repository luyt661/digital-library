CREATE TABLE reservations (
    reservation_id SERIAL PRIMARY KEY,
    member_id INT NOT NULL,
    book_id INT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    queue_position INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reservations_book_status_position
    ON reservations(book_id, status, queue_position);

CREATE INDEX idx_reservations_member_status
    ON reservations(member_id, status);

CREATE UNIQUE INDEX uk_reservations_active_member_book
    ON reservations(member_id, book_id)
    WHERE status = 'ACTIVE';
