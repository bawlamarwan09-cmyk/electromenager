BEGIN;
CREATE TABLE IF NOT EXISTS inventory_account (
 product_id TEXT PRIMARY KEY REFERENCES product(id) ON DELETE RESTRICT,
 quantity INTEGER NOT NULL CHECK(quantity BETWEEN 0 AND 1000000),
 value_centimes BIGINT NOT NULL CHECK(value_centimes BETWEEN 0 AND 1000000000000000),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 CHECK(quantity > 0 OR value_centimes = 0)
);
CREATE TABLE IF NOT EXISTS inventory_movement (
 id TEXT PRIMARY KEY,
 seq BIGSERIAL UNIQUE NOT NULL,
 product_id TEXT NOT NULL REFERENCES inventory_account(product_id) ON DELETE RESTRICT,
 kind TEXT NOT NULL CHECK(kind IN ('opening','purchase','sale','loss','reversal')),
 quantity_delta INTEGER NOT NULL,
 inventory_delta_centimes BIGINT NOT NULL,
 revenue_centimes BIGINT NOT NULL DEFAULT 0,
 profit_centimes BIGINT NOT NULL DEFAULT 0,
 unit_price_centimes BIGINT,
 quantity_after INTEGER NOT NULL CHECK(quantity_after >= 0),
 value_after_centimes BIGINT NOT NULL CHECK(value_after_centimes >= 0),
 occurred_on DATE NOT NULL DEFAULT CURRENT_DATE,
 note TEXT NOT NULL DEFAULT '',
 reverses_id TEXT UNIQUE REFERENCES inventory_movement(id),
 request_hash TEXT NOT NULL,
 created_by TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inventory_movement_product_seq_idx ON inventory_movement(product_id,seq DESC);
CREATE INDEX IF NOT EXISTS inventory_movement_day_idx ON inventory_movement(occurred_on);
CREATE TABLE IF NOT EXISTS operating_expense (
 id TEXT PRIMARY KEY,
 label TEXT NOT NULL,
 category TEXT NOT NULL,
 amount_centimes BIGINT NOT NULL CHECK(amount_centimes > 0 AND amount_centimes <= 1000000000000),
 occurred_on DATE NOT NULL,
 note TEXT NOT NULL DEFAULT '',
 cancelled_at TIMESTAMPTZ,
 created_by TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS operating_expense_day_idx ON operating_expense(occurred_on);
COMMIT;
