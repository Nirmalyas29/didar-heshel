-- Safe to run again: every statement skips what already exists.
CREATE TABLE IF NOT EXISTS orders (
  id             text PRIMARY KEY,
  request_id     uuid NOT NULL UNIQUE,            -- makes a retried submission harmless
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN
                 ('pending','awaiting_whatsapp','confirmed','preparing','ready','completed','cancelled')),
  customer_name  text NOT NULL,
  phone          text NOT NULL,
  address        text NOT NULL,
  preferred_date date NOT NULL,
  preferred_time time NOT NULL,
  instructions   text NOT NULL DEFAULT '',
  items          jsonb NOT NULL,                  -- names and prices as they were when ordered
  total          numeric(12,2),                   -- NULL while any price is unannounced
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status, created_at DESC);

CREATE TABLE IF NOT EXISTS order_history (
  id         bigserial PRIMARY KEY,
  order_id   text NOT NULL REFERENCES orders(id),
  status     text NOT NULL,
  actor      text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS order_history_order_idx ON order_history (order_id, id);
