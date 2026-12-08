-- V20: question provenance and knowledge extension
ALTER TABLE questions ADD COLUMN IF NOT EXISTS exam_year INTEGER;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS exam_region VARCHAR(64);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS duplicate_count INTEGER NOT NULL DEFAULT 1;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS knowledge_extension TEXT;

UPDATE questions SET duplicate_count = 1 WHERE duplicate_count IS NULL;
