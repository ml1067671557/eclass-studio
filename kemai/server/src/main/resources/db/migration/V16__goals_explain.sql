-- V16: weekly goals and explain receipts
CREATE TABLE IF NOT EXISTS weekly_goals (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id),
    parent_id BIGINT NOT NULL REFERENCES users(id),
    week_start DATE NOT NULL,
    target_questions INTEGER NOT NULL DEFAULT 5,
    focus_note VARCHAR(200),
    status VARCHAR(16) NOT NULL DEFAULT 'PROPOSED',
    proposed_by BIGINT NOT NULL REFERENCES users(id),
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ux_weekly_goal UNIQUE (student_id, parent_id, week_start)
);

CREATE TABLE IF NOT EXISTS explain_receipts (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id),
    question_id BIGINT NOT NULL REFERENCES questions(id),
    content TEXT NOT NULL,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    parent_read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_weekly_goals_student ON weekly_goals (student_id, week_start DESC);
CREATE INDEX IF NOT EXISTS ix_explain_student ON explain_receipts (student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_explain_question ON explain_receipts (question_id);
