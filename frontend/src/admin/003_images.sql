-- Photos uploaded from the admin panel, already converted to small WebP files.
-- Safe to run again. Keep in step with server/lib/schema.js.

CREATE TABLE IF NOT EXISTS images (
  id         text PRIMARY KEY,
  bytes      bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
