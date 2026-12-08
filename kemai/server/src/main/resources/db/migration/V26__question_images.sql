-- V26: question image attachments
ALTER TABLE questions ADD COLUMN IF NOT EXISTS image_file_ids JSONB NOT NULL DEFAULT '[]'::jsonb;
CREATE INDEX IF NOT EXISTS ix_questions_image_file_ids ON questions USING gin (image_file_ids);
