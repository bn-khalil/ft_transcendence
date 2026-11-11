-- Apply once to existing databases; preserves existing rows.
CREATE UNIQUE INDEX IF NOT EXISTS company_owner_id_unique ON company (owner_id);
