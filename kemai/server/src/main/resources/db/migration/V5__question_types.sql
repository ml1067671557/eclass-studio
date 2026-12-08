-- V5: question types and multi-answer support
ALTER TABLE questions
    ADD COLUMN question_type VARCHAR(24) NOT NULL DEFAULT 'SINGLE_CHOICE';
ALTER TABLE questions
    ADD COLUMN parent_question_id BIGINT REFERENCES questions(id);
ALTER TABLE questions
    ADD COLUMN correct_answers JSONB;

UPDATE questions
SET correct_answers = jsonb_build_array(answer)
WHERE correct_answers IS NULL;

ALTER TABLE questions
    ALTER COLUMN correct_answers SET DEFAULT '[]'::jsonb;
ALTER TABLE questions
    ALTER COLUMN correct_answers SET NOT NULL;
ALTER TABLE questions
    DROP COLUMN answer;

ALTER TABLE questions
    ADD CONSTRAINT ck_questions_type CHECK (
        question_type IN ('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE', 'MATERIAL')
    );
ALTER TABLE questions
    ADD CONSTRAINT ck_questions_correct_answers_array CHECK (jsonb_typeof(correct_answers) = 'array');

CREATE INDEX ix_questions_parent ON questions (parent_question_id);
CREATE INDEX ix_questions_type ON questions (question_type);

ALTER TABLE answer_attempts
    ADD COLUMN selected_answers JSONB;
UPDATE answer_attempts
SET selected_answers = CASE
        WHEN selected IS NULL THEN '[]'::jsonb
        ELSE jsonb_build_array(selected)
    END;
ALTER TABLE answer_attempts
    ALTER COLUMN selected_answers SET DEFAULT '[]'::jsonb;
ALTER TABLE answer_attempts
    ALTER COLUMN selected_answers SET NOT NULL;
ALTER TABLE answer_attempts
    DROP COLUMN selected;
ALTER TABLE answer_attempts
    ADD CONSTRAINT ck_attempts_selected_array CHECK (jsonb_typeof(selected_answers) = 'array');

ALTER TABLE report_snapshots
    ADD COLUMN generation_source VARCHAR(16) NOT NULL DEFAULT 'SCHEDULED';
ALTER TABLE report_snapshots
    ADD CONSTRAINT ck_report_generation_source CHECK (generation_source IN ('SCHEDULED', 'ON_DEMAND'));
