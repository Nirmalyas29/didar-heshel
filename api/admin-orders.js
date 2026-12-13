import { STATUSES } from '../frontend/src/lib/order.js'
import { isAdmin } from '../server/lib/adminAuth.js'
import { dbConfigured, query, transaction } from '../server/lib/db.js'
import { readJson, send } from '../server/lib/http.js'

const COLUMNS = `id, status, customer_name, phone, address, to_char(preferred_date,'YYYY-MM-DD') AS preferred_date,
  preferred_time::text, instructions, items, total::float8, created_at, updated_at`
const PAGE = 50
const isDate = (s) => /^[1-9]\d{3}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toJSON()?.startsWith(s)
const isOrderId = (s) => typeof s === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(s)

/** GET ?id= | ?from&to&q&status&page — read orders. PATCH {id, from, status} — change status. */
export default async function handler(req, res) {
  if (!isAdmin(req)) return send(res, 401, { message: 'Please sign in.' })
  if (!dbConfigured()) return send(res, 503, { message: 'DATABASE_URL is not configured.' })

  try {
    if (req.method === 'GET') {
      const p = new URL(req.url, 'http://localhost').searchParams
      if (p.get('id')) {
        if (!isOrderId(p.get('id'))) return send(res, 404, { message: 'Order not found.' })
        const order = (await query(`SELECT ${COLUMNS} FROM orders WHERE id = $1`, [p.get('id')])).rows[0]
        if (!order) return send(res, 404, { message: 'Order not found.' })
        const history = (await query('SELECT status, actor, created_at FROM order_history WHERE order_id = $1 ORDER BY id', [order.id])).rows
        return send(res, 200, { order, history })
      }
      const [status, from, to] = ['status', 'from', 'to'].map((key) => p.get(key) ?? '')
      // A mistyped filter must not silently show every order.
      if ((status && !Object.hasOwn(STATUSES, status)) || (from && !isDate(from)) || (to && !isDate(to)))
        return send(res, 400, { message: 'Invalid filter.' })
      const where = []
      const params = []
      const bind = (value) => `$${params.push(value)}`
      const q = p.get('q')?.replaceAll('\0', '').trim().slice(0, 80)
      if (q) {
        const like = bind(`%${q.replace(/[\\%_]/g, '\\$&')}%`)
        const match = [`customer_name ILIKE ${like}`, `phone ILIKE ${like}`, `id ILIKE ${like}`]
        // Find a phone number however its spaces or dashes were typed.
        const digits = q.replace(/\D/g, '')
        if (digits.length >= 4 && /^[+\d\s()-]+$/.test(q)) match.push(`regexp_replace(phone, '[^0-9]', '', 'g') LIKE ${bind(`%${digits}%`)}`)
        where.push(`(${match.join(' OR ')})`)
      }
      if (status) where.push(`status = ${bind(status)}`)
      // Calendar days are India days.
      if (from) where.push(`created_at >= (${bind(from)}::date::timestamp AT TIME ZONE 'Asia/Kolkata')`)
      if (to) where.push(`created_at < ((${bind(to)}::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata')`)
      const page = Math.min(10_000, Math.max(1, parseInt(p.get('page'), 10) || 1))
      const { rows } = await query(
        `SELECT ${COLUMNS} FROM orders ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
         ORDER BY created_at DESC, id LIMIT ${PAGE + 1} OFFSET ${(page - 1) * PAGE}`,
        params,
      )
      return send(res, 200, { orders: rows.slice(0, PAGE), page, hasMore: rows.length > PAGE })
    }

    if (req.method === 'PATCH') {
      const b = await readJson(req)
      if (!isOrderId(b?.id) || !Object.hasOwn(STATUSES, b.status) || !Object.hasOwn(STATUSES, b.from) || b.from === b.status)
        return send(res, 400, { message: 'Invalid status change.' })
      const changed = await transaction(async (db) => {
        const result = await db.query('UPDATE orders SET status = $1, updated_at = now() WHERE id = $2 AND status = $3', [b.status, b.id, b.from])
        if (result.rowCount) await db.query(`INSERT INTO order_history (order_id, status, actor) VALUES ($1, $2, 'admin')`, [b.id, b.status])
        else if (!(await db.query('SELECT 1 FROM orders WHERE id = $1', [b.id])).rows.length) return null
        return result.rowCount
      })
      if (changed === null) return send(res, 404, { message: 'Order not found.' })
      return changed ? send(res, 200, { ok: true }) : send(res, 409, { message: 'This order was changed elsewhere. Reload it and try again.' })
    }
    res.setHeader('Allow', 'GET, PATCH')
    return send(res, 405, { message: 'Method not allowed' })
  } catch (error) {
    console.error('[admin-orders]', error.code ?? error.name)
    return send(res, 500, { message: 'The database request failed.' })
  }
}
