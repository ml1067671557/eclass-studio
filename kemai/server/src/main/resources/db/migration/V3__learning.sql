-- V3: learning model
CREATE TABLE learning_sessions (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id),
    mode VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'IN_PROGRESS',
    total_questions INTEGER NOT NULL DEFAULT 0,
    correct_count INTEGER NOT NULL DEFAULT 0,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT ck_sessions_mode CHECK (mode IN ('DAILY', 'REVIEW', 'QUIZ', 'NODE')),
    CONSTRAINT ck_sessions_status CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'ABANDONED'))
);

CREATE INDEX ix_sessions_student_started ON learning_sessions (student_id, started_at DESC);
CREATE INDEX ix_sessions_status ON learning_sessions (status);

CREATE TABLE answer_attempts (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES learning_sessions(id),
    student_id BIGINT NOT NULL REFERENCES users(id),
    question_id BIGINT NOT NULL REFERENCES questions(id),
    selected VARCHAR(8),
    is_correct BOOLEAN NOT NULL,
    cause VARCHAR(32),
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX ix_attempts_session ON answer_attempts (session_id);
CREATE INDEX ix_attempts_student_created ON answer_attempts (student_id, created_at DESC);
CREATE INDEX ix_attempts_question ON answer_attempts (question_id);

CREATE TABLE wrong_items (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES users(id),
    question_id BIGINT NOT NULL REFERENCES questions(id),
    wrong_count INTEGER NOT NULL DEFAULT 1,
    last_wrong_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    next_review_at TIMESTAMPTZ,
    mastery VARCHAR(16) NOT NULL DEFAULT 'TODO',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ux_wrong_student_question UNIQUE (student_id, question_id),
    CONSTRAINT ck_wrong_mastery CHECK (mastery IN ('TODO', 'REVIEWING', 'MASTERED'))
);

CREATE INDEX ix_wrong_next_review ON wrong_items (student_id, next_review_at);
