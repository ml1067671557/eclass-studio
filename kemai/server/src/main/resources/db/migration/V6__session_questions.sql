-- V6: session question membership
CREATE TABLE session_questions (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
    question_id BIGINT NOT NULL REFERENCES questions(id),
    position INTEGER NOT NULL,
    answered_at TIMESTAMPTZ,
    CONSTRAINT ux_session_question UNIQUE (session_id, question_id)
);

CREATE INDEX ix_session_questions_session ON session_questions (session_id, position);
