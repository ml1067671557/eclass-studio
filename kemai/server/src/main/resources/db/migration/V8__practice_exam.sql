-- V8: knowledge-point practice, grade, exam deadline, map link
ALTER TABLE questions ADD COLUMN IF NOT EXISTS grade VARCHAR(16);
UPDATE questions SET grade = '七年级' WHERE grade IS NULL;

ALTER TABLE learning_sessions ADD COLUMN IF NOT EXISTS deadline_at TIMESTAMPTZ;
ALTER TABLE learning_sessions ADD COLUMN IF NOT EXISTS exam_duration_seconds INTEGER NOT NULL DEFAULT 0;

ALTER TABLE historical_maps ADD COLUMN IF NOT EXISTS period_id BIGINT REFERENCES timeline_periods(id);
CREATE INDEX IF NOT EXISTS ix_historical_maps_period ON historical_maps (period_id);

-- Existing in-progress sessions from before idempotency support.
UPDATE learning_sessions
SET status = 'ABANDONED'
WHERE status = 'IN_PROGRESS';

DROP INDEX IF EXISTS ux_active_session;
CREATE UNIQUE INDEX ux_active_session
ON learning_sessions (student_id, mode)
WHERE status = 'IN_PROGRESS';

UPDATE historical_maps
SET period_id = (SELECT id FROM timeline_periods WHERE name = '北宋' LIMIT 1)
WHERE id = 1 AND period_id IS NULL;
