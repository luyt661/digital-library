CREATE TABLE fine_policies (
    policy_id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    daily_rate DECIMAL(10, 2) NOT NULL,
    grace_days INT DEFAULT 0,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fines (
    fine_id SERIAL PRIMARY KEY,
    member_id INT NOT NULL,
    loan_item_id INT NOT NULL,
    policy_id INT REFERENCES fine_policies(policy_id),
    daily_rate_snapshot DECIMAL(10, 2) NOT NULL,
    fine_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'UNPAID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fine_payments (
    payment_id SERIAL PRIMARY KEY,
    fine_id INT REFERENCES fines(fine_id) ON DELETE CASCADE,
    payment_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(100),
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
