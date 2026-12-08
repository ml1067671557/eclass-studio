-- V15: shareable parent weekly reports
ALTER TABLE report_snapshots ADD COLUMN IF NOT EXISTS share_token VARCHAR(64);
ALTER TABLE report_snapshots ADD COLUMN IF NOT EXISTS share_expires_at TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS ux_report_share_token ON report_snapshots (share_token) WHERE share_token IS NOT NULL;
