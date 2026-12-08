-- V29: original question source references
CREATE TABLE IF NOT EXISTS question_sources (
    id BIGSERIAL PRIMARY KEY,
    question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    source_file VARCHAR(255),
    source_variant VARCHAR(32),
    source_number VARCHAR(32),
    paragraph_start INTEGER,
    paragraph_end INTEGER,
    source_label VARCHAR(255),
    year INTEGER,
    region VARCHAR(64),
    exam_type VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_question_sources_question ON question_sources(question_id);
