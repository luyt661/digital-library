CREATE TABLE members (
    member_id SERIAL PRIMARY KEY,
    membership_number VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    role VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    max_active_loans INT DEFAULT 5,
    google_sub VARCHAR(255) UNIQUE,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE member_profiles (
    member_id INT PRIMARY KEY REFERENCES members(member_id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    date_of_birth DATE,
    phone VARCHAR(50),
    avatar_url VARCHAR(500),
    gender VARCHAR(50)
);
