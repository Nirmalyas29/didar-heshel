import { query } from './db.js'

/*import { query } from './db.js'

/*
 * Tables added after the first release. Running CREATE TABLE IF NOT EXISTS is
 * idempotent and takes a millisecond, so a warm function creates them on first use
 * instead of needing a manual migration step in the dashboard.
 * `db/migrations/*.sql` holds the same definitions for local and CI runs.
 */
const DDL = `
CREATE TABLE IF NOT EXISTS site_content (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_by text NOT NULL DEFAULT 'admin',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_users (
  id            text PRIMARY KEY,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS images (
  id         text PRIMARY KEY,
  bytes      bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
`

let ready = null

/** Creates the tables once per warm instance; a failure is retried on the next call. */
export function ensureSchema() {
  if (!ready) {
    ready = query(DDL).catch((error) => {
      ready = null
      throw error
    })
  }
  return ready
}

/** PostgreSQL's code for "that table does not exist yet". */
export const isMissingTable = (error) => error?.code === '42P01'
 * Tables added after the first release. Running CREATE TABLE IF NOT EXISTS is
 * idempotent and takes a millisecond, so a warm function creates them on first use
 * instead of needing a manual migration step in the dashboard.
 * `db/migrations/*.sql` holds the same definitions for local and CI runs.
 */
const DDL = `
CREATE TABLE IF NOT EXISTS site_content (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_by text NOT NULL DEFAULT 'admin',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_users (
  id            text PRIMARY KEY,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
`

let ready = null

/** Creates the tables once per warm instance; a failure is retried on the next call. */
export function ensureSchema() {
  if (!ready) {
    ready = query(DDL).catch((error) => {
      ready = null
      throw error
    })
  }
  return ready
}

/** PostgreSQL's code for "that table does not exist yet". */
export const isMissingTable = (error) => error?.code === '42P01'
