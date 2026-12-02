CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_loans_created_at ON loans(created_at);
CREATE INDEX idx_loan_items_status ON loan_items(status);
CREATE INDEX idx_loan_items_due_at ON loan_items(due_at);
CREATE INDEX idx_loan_items_borrowed_at ON loan_items(borrowed_at);
CREATE INDEX idx_loan_items_returned_at ON loan_items(returned_at);
