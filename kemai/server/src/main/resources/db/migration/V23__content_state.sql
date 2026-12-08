-- V23: content triage state
ALTER TABLE questions ADD COLUMN IF NOT EXISTS content_state VARCHAR(24) NOT NULL DEFAULT 'READY';

UPDATE questions
SET content_state = 'MISSING_ANSWER'
WHERE content_state = 'READY'
  AND (explanation IS NULL OR btrim(explanation) = '' OR jsonb_array_length(correct_answers) = 0);

CREATE INDEX IF NOT EXISTS ix_questions_content_state ON questions (content_state, updated_at DESC);
