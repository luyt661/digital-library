-- 1. Thêm 2 trường mới vào bảng member_profiles hiện có để theo dõi Streak
ALTER TABLE member_profiles
ADD COLUMN current_streak INTEGER DEFAULT 0,
ADD COLUMN last_activity_date DATE;

-- 2. Tạo bảng mới hoàn toàn để lưu các trích dẫn (Quotes)
CREATE TABLE member_quotes (
    quote_id SERIAL PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES members(member_id) ON DELETE CASCADE,
    book_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
