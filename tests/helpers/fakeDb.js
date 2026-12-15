/*
 * Stands in for PostgreSQL by replacing pg.Pool's connect/query. It understands only the statements the
 * handlers send, so it proves handler behaviour (commit, rollback, replay, errors), NOT that the SQL is
 * valid. tests/db.integration.test.js covers that against a real server.
 */
import { mock } from 'node:test'
import pg from 'pg'

export function startFakeDb() {
  const db = {
    orders: [],
    history: [],
    admins: [],
    content: [],
    images: [],
    log: [], // every statement, in order: { sql, params }
    released: [], // the argument of every client.release()
    failures: [], // [regex, error] pairs
    failOn(pattern, error = Object.assign(new Error('boom: secret-connection-detail'), { code: '08006' })) {
      db.failures.push([pattern, error])
    },
    sql: () => db.log.map((q) => q.sql),
  }
  let snapshot

  function run(text, params = []) {
    const sql = text.replace(/\s+/g, ' ').trim()
    db.log.push({ sql, params })
    const failure = db.failures.find(([pattern]) => pattern.test(sql))
    if (failure) throw failure[1]

    const result = (rows) => ({ rows: structuredClone(rows), rowCount: rows.length })
    if (sql === 'BEGIN') snapshot = structuredClone({ orders: db.orders, history: db.history })
    else if (sql === 'ROLLBACK') Object.assign(db, snapshot)
    else if (sql === 'COMMIT') snapshot = undefined
    else if (sql.startsWith('INSERT INTO orders')) {
      const [id, request_id, customer_name, phone, address, preferred_date, preferred_time, instructions, items, total] = params
      if (db.orders.some((o) => o.request_id === request_id)) return result([])
      const now = new Date().toISOString()
      const order = { id, request_id, status: 'pending', customer_name, phone, address, preferred_date, preferred_time: `${preferred_time}:00`, instructions, items: JSON.parse(items), total, created_at: now, updated_at: now }
      db.orders.push(order)
      return result([order])
    } else if (sql.startsWith('INSERT INTO order_history')) {
      const [order_id, status] = params
      const actor = sql.includes("'admin'") ? 'admin' : 'customer'
      db.history.push({ order_id, status: status ?? 'pending', actor, created_at: new Date().toISOString() })
    } else if (sql.startsWith('UPDATE orders SET status')) {
      const [status, id, from] = params
      const order = db.orders.find((o) => o.id === id && o.status === from)
      if (!order) return result([])
      order.status = status
      return result([order])
    } else if (sql.endsWith('WHERE request_id = $1')) return result(db.orders.filter((o) => o.request_id === params[0]))
    else if (sql.startsWith('SELECT 1 FROM orders') || sql.endsWith('FROM orders WHERE id = $1')) return result(db.orders.filter((o) => o.id === params[0]))
    else if (sql.startsWith('SELECT status, actor')) return result(db.history.filter((h) => h.order_id === params[0]))
    else if (sql.startsWith('CREATE TABLE')) return result([]) // schema bootstrap
    else if (sql.startsWith('SELECT id, password_hash FROM admin_users')) return result(db.admins.filter((a) => a.id === params[0]))
    else if (sql.startsWith('INSERT INTO admin_users')) {
      const [id, password_hash] = params
      const existing = db.admins.find((a) => a.id === id)
      if (sql.includes('DO NOTHING')) {
        if (existing) return result([])
        const created = { id, password_hash }
        db.admins.push(created)
        return result([created])
      }
      if (existing) existing.password_hash = password_hash
      else db.admins.push({ id, password_hash })
      return result([])
    } else if (sql.startsWith('INSERT INTO images')) {
      const [id, bytes] = params
      if (!db.images.some((i) => i.id === id)) db.images.push({ id, bytes })
      return result([])
    } else if (sql.startsWith('SELECT bytes FROM images')) return { rows: db.images.filter((i) => i.id === params[0]).map((i) => ({ bytes: i.bytes })), rowCount: 0 }
    else if (sql.startsWith('DELETE FROM images')) {
      // Mirrors the NOT EXISTS clause: a photo that saved content still mentions is kept.
      const needle = params[1].replaceAll('%', '')
      const used = db.content.some((c) => JSON.stringify(c.value).includes(needle))
      const before = db.images.length
      if (!used) db.images = db.images.filter((i) => i.id !== params[0])
      return { rows: [], rowCount: before - db.images.length }
    } else if (sql.startsWith('SELECT key, value FROM site_content')) return result(db.content)
    else if (sql.startsWith('INSERT INTO site_content')) {
      const [key, value] = params
      const entry = db.content.find((c) => c.key === key)
      if (entry) entry.value = JSON.parse(value)
      else db.content.push({ key, value: JSON.parse(value) })
      return result([])
    } else if (sql.startsWith('DELETE FROM site_content')) {
      db.content = db.content.filter((c) => c.key !== params[0])
      return result([])
    }
    // The list query: WHERE clauses are asserted as text, not evaluated here.
    else if (sql.includes('ORDER BY created_at DESC')) {
      const [, limit, offset] = sql.match(/LIMIT (\d+) OFFSET (\d+)/)
      return result(db.orders.slice(Number(offset), Number(offset) + Number(limit)))
    } else throw new Error(`fakeDb does not know: ${sql}`)
    return result([])
  }

  mock.method(pg.Pool.prototype, 'query', async (text, params) => run(text, params))
  mock.method(pg.Pool.prototype, 'connect', async () => ({
    query: async (text, params) => run(text, params),
    release: (error) => db.released.push(error),
  }))
  return db
}
