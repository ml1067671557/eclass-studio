-- V28: historical map PDF source URL
ALTER TABLE historical_maps ADD COLUMN IF NOT EXISTS source_url TEXT;
