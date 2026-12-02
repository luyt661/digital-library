ALTER TABLE fine_payments ADD COLUMN transaction_reference VARCHAR(255);
ALTER TABLE fine_policies ADD COLUMN maximum_fine DECIMAL(10, 2);
