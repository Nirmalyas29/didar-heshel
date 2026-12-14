import { randomBytes } from 'node:crypto'
import { indiaNow, priceItems, validateCustomer } from '../frontend/src/lib/order.js'
import { getMenu } from '../server/lib/content.js'
import { dbConfigured, query, transaction } from '../server/lib/db.js'
import { readJson, send } from '../server/lib/http.js'
import { getClientIp, rateLimit } from '../server/lib/rateLimit.js'

const NOT_PLACED = 'Your order has not been placed.'
// For failures where an earlier attempt may already have been saved.
const UNSURE = 'We could not confirm that your order was saved. Please try again without changing your details; retrying will not create a duplicate.'
const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const COLUMNS = `id, status, customer_name, phone, address, to_char(preferred_date,'YYYY-MM-DD') AS preferred_date,
  preferred_time::text, instructions, items, total::float8`
const BY_REQUEST = `SELECT ${COLUMNS} FROM orders WHERE request_id = $1`
const newId = (now) => `DH-${indiaNow(now).slice(2, 10).replaceAll('-', '')}-${randomBytes(4).toString('hex').toUpperCase()}`

/** POST /api/orders — saves one order. Success is returned only after the database commits. */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { message: 'Method not allowed' })
  }
  const limit = await rateLimit({ scope: 'order', identifier: getClientIp(req), limit: 8, windowSeconds: 600 })
  if (!limit.allowed) return send(res, 429, { message: `Too many attempts. Please wait a few minutes. ${UNSURE}` })
  if (!dbConfigured()) return send(res, 503, { message: `Online ordering is not set up yet. ${NOT_PLACED}` })

  const body = await readJson(req)
  if (typeof body?.requestId !== 'string' || !UUID.test(body.requestId)) return send(res, 400, { message: `Invalid request. ${NOT_PLACED}` })

  try {
    // Look for a saved copy first: a retry must succeed even if the menu or the clock has moved on since.
    const saved = (await query(BY_REQUEST, [body.requestId])).rows[0]
    if (saved) return send(res, 200, { order: saved })

    const priced = priceItems(body.items, await getMenu())
    if (!priced) return send(res, 400, { message: `Some items in your cart are no longer valid. ${NOT_PLACED}` })
    const { values: v, errors } = validateCustomer(body.customer)
    if (Object.keys(errors).length) return send(res, 422, { message: `Please check your details. ${NOT_PLACED}`, errors })

    const order = await transaction(async (db) => {
      const inserted = await db.query(
        `INSERT INTO orders (id, request_id, customer_name, phone, address, preferred_date, preferred_time, instructions, items, total)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (request_id) DO NOTHING RETURNING ${COLUMNS}`,
        [newId(new Date()), body.requestId, v.name, v.phone, v.address, v.date, v.time, v.instructions, JSON.stringify(priced.lines), priced.total],
      )
      // A simultaneous request with the same ID won the insert.
      if (!inserted.rows[0]) return (await db.query(BY_REQUEST, [body.requestId])).rows[0]
      await db.query(`INSERT INTO order_history (order_id, status, actor) VALUES ($1, 'pending', 'customer')`, [inserted.rows[0].id])
      return inserted.rows[0]
    })
    return send(res, 201, { order })
  } catch (error) {
    console.error('[orders] save failed:', error.code ?? error.name)
    return send(res, 500, { message: UNSURE })
  }
}
