-- Existing assets expire 72 hours after their original upload completion.
ALTER TABLE assets ADD COLUMN expires_at INTEGER;
UPDATE assets SET expires_at=COALESCE(completed_at,created_at)+259200000 WHERE expires_at IS NULL;
CREATE INDEX IF NOT EXISTS assets_expiry_idx ON assets(expires_at);
