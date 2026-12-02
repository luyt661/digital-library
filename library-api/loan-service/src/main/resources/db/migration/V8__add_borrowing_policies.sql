CREATE TABLE borrowing_policies (
    policy_id SERIAL PRIMARY KEY,
    allow_book_renewal BOOLEAN NOT NULL DEFAULT TRUE,
    max_active_loans INT NOT NULL DEFAULT 5,
    default_duration_days INT NOT NULL DEFAULT 14,
    max_renewals INT NOT NULL DEFAULT 2,
    max_reservations INT NOT NULL DEFAULT 3,
    reservation_expiration_hours INT NOT NULL DEFAULT 48,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO borrowing_policies (allow_book_renewal, max_active_loans, default_duration_days, max_renewals, max_reservations, reservation_expiration_hours, is_active)
VALUES (true, 5, 14, 2, 3, 48, true);
