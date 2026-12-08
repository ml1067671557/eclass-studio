-- V27: historical map source assets
ALTER TABLE historical_maps ADD COLUMN IF NOT EXISTS source_file_id BIGINT REFERENCES files(id);
ALTER TABLE historical_maps ADD COLUMN IF NOT EXISTS source_page INTEGER;
