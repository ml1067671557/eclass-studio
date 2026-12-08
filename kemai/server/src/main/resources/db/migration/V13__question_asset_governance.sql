-- V13: question asset governance
CREATE TABLE IF NOT EXISTS import_batches (
    id BIGSERIAL PRIMARY KEY,
    file_name VARCHAR(255),
    operator_id BIGINT REFERENCES users(id),
    total_rows INTEGER NOT NULL DEFAULT 0,
    imported_rows INTEGER NOT NULL DEFAULT 0,
    failed_rows INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(16) NOT NULL DEFAULT 'PREVIEW',
    errors JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    rolled_back_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS question_versions (
    id BIGSERIAL PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES questions(id),
    version INTEGER NOT NULL,
    snapshot JSONB NOT NULL,
    editor_id BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE questions ADD COLUMN IF NOT EXISTS source_url VARCHAR(500);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS source_site VARCHAR(160);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS license_note VARCHAR(300);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS fingerprint VARCHAR(64);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS review_status VARCHAR(16) NOT NULL DEFAULT 'DRAFT';
ALTER TABLE questions ADD COLUMN IF NOT EXISTS reviewer_id BIGINT REFERENCES users(id);
ALTER TABLE questions ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1;
ALTER TABLE questions ADD COLUMN IF NOT EXISTS import_batch_id BIGINT REFERENCES import_batches(id);

UPDATE questions
SET fingerprint = md5(lower(regexp_replace(stem, '[[:space:]]+', '', 'g')))
WHERE fingerprint IS NULL;

UPDATE questions
SET review_status = CASE
    WHEN status = 'PUBLISHED' THEN 'APPROVED'
    WHEN status = 'ARCHIVED' THEN 'ARCHIVED'
    ELSE 'DRAFT'
END
WHERE review_status = 'DRAFT';

CREATE INDEX IF NOT EXISTS ix_questions_fingerprint ON questions (fingerprint);
CREATE INDEX IF NOT EXISTS ix_questions_batch ON questions (import_batch_id);
CREATE INDEX IF NOT EXISTS ix_question_versions_question ON question_versions (question_id, version DESC);
