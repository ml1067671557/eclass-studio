-- V19: paper class binding and paper score bookkeeping
ALTER TABLE papers ADD COLUMN IF NOT EXISTS class_id BIGINT REFERENCES classes(id);
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS paper_id BIGINT REFERENCES papers(id);
ALTER TABLE learning_sessions ADD COLUMN IF NOT EXISTS score INTEGER;
ALTER TABLE learning_sessions ADD COLUMN IF NOT EXISTS max_score INTEGER;

CREATE INDEX IF NOT EXISTS ix_papers_class ON papers (class_id);
CREATE INDEX IF NOT EXISTS ix_assignments_paper ON assignments (paper_id);
