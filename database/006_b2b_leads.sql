BEGIN;
CREATE TABLE IF NOT EXISTS b2b_lead (
 id TEXT PRIMARY KEY,
 name TEXT NOT NULL,
 company TEXT NOT NULL,
 city TEXT NOT NULL,
 phone TEXT NOT NULL,
 email TEXT,
 budget TEXT NOT NULL,
 message TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','quoted','won','closed')),
 consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS b2b_lead_created_idx ON b2b_lead(created_at DESC);
COMMIT;
