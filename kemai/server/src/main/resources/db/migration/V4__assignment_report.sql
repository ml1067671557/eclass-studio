-- V4: assignments and reports
CREATE TABLE assignments (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(128) NOT NULL,
    knowledge_point_id BIGINT REFERENCES knowledge_points(id),
    question_count INTEGER NOT NULL DEFAULT 0,
    due_at TIMESTAMPTZ,
    created_by BIGINT NOT NULL REFERENCES users(id),
    created_by_role VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'ASSIGNED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_assignments_status CHECK (status IN ('ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED')),
    CONSTRAINT ck_assignments_creator_role CHECK (created_by_role IN ('ADMIN', 'PARENT'))
);

CREATE INDEX ix_assignments_creator ON assignments (created_by, created_at DESC);

CREATE TABLE assignment_targets (
    id BIGSERIAL PRIMARY KEY,
    assignment_id BIGINT NOT NULL REFERENCES assignments(id),
    student_id BIGINT NOT NULL REFERENCES users(id),
    status VARCHAR(16) NOT NULL DEFAULT 'ASSIGNED',
    progress INTEGER NOT NULL DEFAULT 0,
    completed_at TIMESTAMPTZ,
    CONSTRAINT ux_assignment_student UNIQUE (assignment_id, student_id),
    CONSTRAINT ck_assignment_target_status CHECK (status IN ('ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'EXPIRED'))
);

CREATE INDEX ix_assignment_targets_student ON assignment_targets (student_id, status);

ALTER TABLE learning_sessions
    ADD COLUMN assignment_id BIGINT REFERENCES assignments(id);
CREATE INDEX ix_sessions_assignment ON learning_sessions (assignment_id);

CREATE TABLE report_snapshots (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id),
    period_type VARCHAR(16) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    payload JSONB NOT NULL,
    pdf_file_id BIGINT REFERENCES files(id),
    generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ux_report_period UNIQUE (student_id, period_type, period_start),
    CONSTRAINT ck_report_period_type CHECK (period_type IN ('WEEK', 'MONTH'))
);

CREATE INDEX ix_report_student_start ON report_snapshots (student_id, period_start DESC);
