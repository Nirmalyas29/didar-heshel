/*
 * Runs the real SQL against a real PostgreSQL. Skipped unless TEST_DATABASE_URL is set.
 * Use a DISPOSABLE database and its direct (not pooled) connection string: everything happens in a
 * temporary schema that is dropped afterwards.
 */
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { after, before, describe, it } from 'node:test'
import pg from 'pg'
import adminOrders from '../api/admin-orders.js'
import orders from '../api/orders.js'
import { migrate } from '../scripts/migrate.mjs'
import { sessionCookie } from '../server/lib/adminAuth.js'
import { closePool } from '../server/lib/db.js'
import { call, orderBody, setupEnv } from './helpers/api.js'

const base = process.env.TEST_DATABASE_URL

describe('PostgreSQL integration', { skip: !base && 'set TEST_DATABASE_URL to run' }, () => {
  const schema = `dh_test_${randomUUID().slice(0, 8)}`
  let env
  let client

  const place = (overrides) => call(orders, { method: 'POST', body: orderBody({ requestId: randomUUID(), ...overrides }), headers: { 'x-forwarded-for': randomUUID() } })
  const admin = (options) => call(adminOrders, { ...options, headers: { cookie: sessionCookie().split(';')[0] } })
  const list = async (query) => {
    const res = await admin({ url: `/api/admin-orders?${new URLSearchParams(query)}` })
    assert.equal(res.statusCode, 200, JSON.stringify(res.body))
    return res.body.orders.map((o) => o.id)
  }
  const count = async (table) => Number((await client.query(`SELECT count(*) FROM ${table}`)).rows[0].count)

  before(async () => {
    const url = new URL(base)
    url.searchParams.set('options', `-c search_path=${schema}`)
    env = await setupEnv({ DATABASE_URL: url.href })
    client = new pg.Client({ connectionString: url.href })
    await client.connect()
    await client.query(`CREATE SCHEMA ${schema}`)
  })

  after(async () => {
    await closePool()
    await client?.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`)
    await client?.end()
    await env?.cleanup()
  })

  it('migrates, and migrating again changes nothing', async () => {
    assert.deepEqual(await migrate(client), ['001_orders.sql'])
    assert.deepEqual(await migrate(client), [])
    await client.query(readFileSync(new URL('../db/migrations/001_orders.sql', import.meta.url), 'utf8'))
  })

  it('stores one order for simultaneous retries', async () => {
    const requestId = randomUUID()
    const results = await Promise.all(Array.from({ length: 5 }, () => place({ requestId })))
    assert.ok(results.every((r) => [200, 201].includes(r.statusCode)), JSON.stringify(results.map((r) => r.body)))
    assert.equal(new Set(results.map((r) => r.body.order.id)).size, 1)
    assert.equal(await count('orders'), 1)
    assert.equal(await count('order_history'), 1)
    const { order } = results[0].body
    assert.equal(order.status, 'pending')
    assert.equal(order.preferred_date, '2099-01-01')
    assert.equal(order.preferred_time, '12:30:00')
    assert.equal(order.total, null)
  })

  it('rolls the order back if its history cannot be written', async () => {
    const before = await count('orders')
    await client.query("ALTER TABLE order_history ADD CONSTRAINT test_block CHECK (actor <> 'customer') NOT VALID")
    try {
      assert.equal((await place()).statusCode, 500)
      assert.equal(await count('orders'), before)
    } finally {
      await client.query('ALTER TABLE order_history DROP CONSTRAINT test_block')
    }
  })

  it('filters by text, phone digits, status and India calendar day', async () => {
    const customer = { ...orderBody().customer, name: 'Unique 100% Person', phone: '+91 98300-12345' }
    const { id } = (await place({ customer })).body.order
    // 00:30 on 14 December in India is still 13 December in UTC.
    await client.query("UPDATE orders SET created_at = '2026-12-13T19:00:00Z' WHERE id = $1", [id])
    assert.deepEqual(await list({ q: 'unique 100%' }), [id])
    assert.deepEqual(await list({ q: '9830012345' }), [id])
    assert.deepEqual(await list({ q: id.toLowerCase() }), [id])
    assert.deepEqual(await list({ q: '_nobody_' }), [])
    assert.deepEqual(await list({ from: '2026-12-14', to: '2026-12-14' }), [id])
    assert.deepEqual(await list({ to: '2026-12-13' }), [])
    assert.ok((await list({ status: 'pending' })).includes(id))
    assert.deepEqual(await list({ status: 'ready' }), [])
  })

  it('updates status once and refuses the stale second change', async () => {
    const { id } = (await place()).body.order
    const patch = (status) => admin({ method: 'PATCH', body: { id, from: 'pending', status } })
    const [a, b] = await Promise.all([patch('confirmed'), patch('cancelled')])
    assert.deepEqual([a.statusCode, b.statusCode].sort(), [200, 409])
    const detail = await admin({ url: `/api/admin-orders?id=${id}` })
    assert.equal(detail.body.history.length, 2)
    assert.equal(detail.body.history[1].status, detail.body.order.status)
  })
})
