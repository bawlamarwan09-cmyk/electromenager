BEGIN;
ALTER TABLE b2b_lead ADD COLUMN IF NOT EXISTS segment TEXT NOT NULL DEFAULT 'revendeur' CHECK (segment IN ('revendeur','promoteur','hotel'));
CREATE INDEX IF NOT EXISTS b2b_lead_segment_created_idx ON b2b_lead(segment,created_at DESC);
COMMIT;
