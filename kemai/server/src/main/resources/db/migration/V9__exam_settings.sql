-- V9: configurable stage exam
CREATE TABLE exam_settings (
    id SMALLINT PRIMARY KEY DEFAULT 1,
    question_count INTEGER NOT NULL DEFAULT 5,
    duration_minutes INTEGER NOT NULL DEFAULT 20,
    pass_score INTEGER NOT NULL DEFAULT 60,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT ck_exam_singleton CHECK (id = 1)
);

INSERT INTO exam_settings (id, question_count, duration_minutes, pass_score)
VALUES (1, 5, 20, 60)
ON CONFLICT (id) DO NOTHING;
