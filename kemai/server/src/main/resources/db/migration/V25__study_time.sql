-- V25: visible study time
CREATE TABLE IF NOT EXISTS study_time_daily (
    user_id BIGINT NOT NULL REFERENCES users(id),
    day DATE NOT NULL,
    seconds INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, day)
);
