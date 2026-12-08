-- V30: option-level image attachments
ALTER TABLE questions ADD COLUMN IF NOT EXISTS option_image_ids JSONB NOT NULL DEFAULT '{}'::jsonb;
