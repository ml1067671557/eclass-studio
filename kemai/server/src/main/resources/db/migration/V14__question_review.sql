-- V14: question review and content operations
ALTER TABLE questions ADD COLUMN IF NOT EXISTS review_comment VARCHAR(500);
CREATE INDEX IF NOT EXISTS ix_questions_review_status ON questions (review_status, updated_at DESC);
