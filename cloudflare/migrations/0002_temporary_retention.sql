-- Existing assets expire 72 hours after their original upload completion.
ALTER TABLE assets ADD COLUMN expires_at INTEGER;
UPDATE assets SET expires_at=COALESCE((SELECT completed_at FROM uploads WHERE uploads.id=assets.upload_id),created_at)+259200000 WHERE expires_at IS NULL;
CREATE INDEX IF NOT EXISTS assets_expiry_idx ON assets(expires_at);
