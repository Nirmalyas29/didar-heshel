// TEMPORARY: one-off schema setup for the ordering database. Deleted after use.
// Every statement is idempotent, and the endpoint needs the setup token.
import { dbConfigured, query } from '../server/lib/db.js'
import { send } from '../server/lib/http.js'

const TOKEN = '5f3c1d9a7b2e4c60'

const SQL = `
CREATE TABLE IF NOT EXISTS orders (
  id             text PRIMARY KEY,
  request_id     uuid NOT NULL UNIQUE,
  status         text NOT NULL DEFAULT 'pending' CHECK (status IN
                 ('pending','awaiting_whatsapp','confirmed','preparing','ready','completed','cancelled')),
  customer_name  text NOT NULL,
  phone          text NOT NULL,
  address        text NOT NULL,
  preferred_date date NOT NULL,
  preferred_time time NOT NULL,
  instructions   text NOT NULL DEFAULT '',
  items          jsonb NOT NULL,
  total          numeric(12,2),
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

CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO schema_migrations (name) VALUES ('001_orders.sql') ON CONFLICT (name) DO NOTHING;
`

export default async function handler(req, res) {
  if (req.headers['x-setup-token'] !== TOKEN) return send(res, 404, { message: 'Not found' })
  if (!dbConfigured()) return send(res, 503, { message: 'No database configured' })
  try {
    await query(SQL)
    if (new URL(req.url, 'http://x').searchParams.get('delete') === 'test') {
      const found = await query(`SELECT id FROM orders WHERE instructions = 'migration check - delete this order'`)
      const ids = found.rows.map((r) => r.id)
      if (ids.length) {
        await query(`DELETE FROM order_history WHERE order_id = ANY($1::text[])`, [ids])
        await query(`DELETE FROM orders WHERE id = ANY($1::text[])`, [ids])
      }
      return send(res, 200, { ok: true, removed: ids })
    }
    const tables = await query(
      `SELECT string_agg(t, ', ' ORDER BY t) AS names FROM unnest(ARRAY['orders','order_history','schema_migrations']) AS t
       WHERE to_regclass('public.' || t) IS NOT NULL`,
    )
    const counts = await query(`SELECT (SELECT count(*) FROM orders) AS orders, (SELECT count(*) FROM order_history) AS history`)
    return send(res, 200, { ok: true, tables: tables.rows[0]?.names ?? '', counts: counts.rows[0] })
  } catch (error) {
    return send(res, 500, { ok: false, code: error?.code ?? error?.name, detail: String(error?.message ?? '').slice(0, 300) })
  }
}
