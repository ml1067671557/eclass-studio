-- V7: student timeline periods
CREATE TABLE timeline_periods (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    start_label VARCHAR(32) NOT NULL,
    end_label VARCHAR(32) NOT NULL,
    period_order INTEGER NOT NULL,
    summary TEXT,
    capital VARCHAR(128),
    key_events JSONB NOT NULL DEFAULT '[]'::jsonb,
    influence TEXT,
    people JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX ux_timeline_order ON timeline_periods (period_order);
CREATE INDEX ix_timeline_status ON timeline_periods (status);
