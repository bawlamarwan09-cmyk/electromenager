BEGIN;
CREATE TABLE IF NOT EXISTS store_request (
  id TEXT PRIMARY KEY,
  request_type TEXT NOT NULL CHECK (request_type IN ('quote','order')),
  customer_type TEXT NOT NULL CHECK (customer_type IN ('particulier','revendeur','promoteur','hotel')),
  name TEXT NOT NULL,
  company TEXT,
  city TEXT NOT NULL,
  delivery_address TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(items) = 'array'),
  estimated_total_centimes INTEGER,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','quoted','confirmed','preparing','shipped','completed','cancelled')),
  consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_request_created_idx ON store_request(created_at DESC);
CREATE INDEX IF NOT EXISTS store_request_status_created_idx ON store_request(status,created_at DESC);
CREATE INDEX IF NOT EXISTS store_request_type_created_idx ON store_request(request_type,created_at DESC);
COMMIT;
