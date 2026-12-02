ALTER TABLE loans ADD COLUMN renew_count integer DEFAULT 0;
ALTER TABLE loans ADD COLUMN last_renewed_at timestamp;
