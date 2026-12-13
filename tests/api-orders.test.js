import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it, mock } from 'node:test'
import { Readable } from 'node:stream'
import handler from '../api/orders.js'
import { call, orderBody, setupEnv } from './helpers/api.js'
import { startFakeDb } from './helpers/fakeDb.js'
import { createRes } from './helpers/fakeUpstash.js'

let env
let db
beforeEach(async () => {
  mock.method(console, 'error', () => {})
  env = await setupEnv()
  db = startFakeDb()
})
afterEach(async () => {
  mock.restoreAll()
  await env.cleanup()
})

const post = (body = orderBody(), headers) => call(handler, { method: 'POST', body, headers })

describe('POST /api/orders: creation', () => {
  it('stores the order and its history, and commits before answering', async () => {
    const res = createRes()
    const json = res.json
    let sqlAtResponse
    res.json = (body) => {
      sqlAtResponse = db.sql()
      return json(body)
    }
    await handler({ method: 'POST', headers: { 'content-type': 'application/json' }, body: orderBody() }, res)

    assert.equal(res.statusCode, 201)
    assert.equal(sqlAtResponse.at(-1), 'COMMIT')
    assert.equal(db.orders.length, 1)
    assert.deepEqual(db.history.map((h) => [h.status, h.actor]), [['pending', 'customer']])
    assert.match(res.body.order.id, /^DH-\d{6}-[0-9A-F]{8}$/)
    assert.equal(res.headers['cache-control'], 'no-store')
  })

  it('ignores status, price, name and total sent by the browser', async () => {
    const res = await post(orderBody({ status: 'confirmed', total: 1, items: [{ id: 'sample-thali', qty: 1, price: 1, name: 'Free' }] }))
    assert.equal(res.body.order.status, 'pending')
    assert.equal(res.body.order.total, null)
    assert.equal(res.body.order.items[0].name, 'Bengali Thali')
    assert.equal(res.body.order.items[0].price, null)
  })

  it('accepts a streamed body with Bengali text split between chunks (local dev server)', async () => {
    const bytes = Buffer.from(JSON.stringify(orderBody({ customer: { ...orderBody().customer, instructions: 'কম ঝাল' } })))
    const split = bytes.indexOf(Buffer.from('ক')) + 1
    const req = Object.assign(Readable.from([bytes.subarray(0, split), bytes.subarray(split)]), { method: 'POST', headers: { 'content-type': 'application/json' } })
    const res = createRes()
    await handler(req, res)
    assert.equal(res.body.order.instructions, 'কম ঝাল')
  })

  it('removes characters PostgreSQL cannot store', async () => {
    const res = await post(orderBody({ customer: { ...orderBody().customer, name: 'Te\u0000st\nPerson' } }))
    assert.equal(res.statusCode, 201)
    assert.equal(res.body.order.customer_name, 'Test Person')
  })
})

describe('POST /api/orders: duplicate retries', () => {
  it('returns the saved order instead of creating another', async () => {
    const first = await post()
    const second = await post()
    assert.equal(second.statusCode, 200)
    assert.equal(second.body.order.id, first.body.order.id)
    assert.equal(db.orders.length, 1)
    assert.equal(db.history.length, 1)
  })

  it('still returns it when the time has passed or a dish can no longer be ordered', async () => {
    const first = await post()
    const late = await post(orderBody({ customer: { ...orderBody().customer, date: '2000-01-01' } }))
    const gone = await post(orderBody({ items: [{ id: 'removed-dish', qty: 1 }] }))
    for (const res of [late, gone]) {
      assert.equal(res.statusCode, 200)
      assert.equal(res.body.order.id, first.body.order.id)
    }
  })

  it('creates one order when identical requests race', async () => {
    const results = await Promise.all([post(), post(), post()])
    assert.equal(db.orders.length, 1)
    assert.equal(db.history.length, 1)
    assert.equal(new Set(results.map((r) => r.body.order.id)).size, 1)
  })

  it('never says "not placed" when rate limited, since the order may be saved', async () => {
    for (let i = 0; i < 8; i++) await post()
    const res = await post()
    assert.equal(res.statusCode, 429)
    assert.doesNotMatch(res.body.message, /not been placed/)
  })
})

describe('POST /api/orders: validation', () => {
  const good = orderBody().customer
  let client = 0 // a new address each time, so the rate limit does not interfere
  const rejects = async (body, status) => {
    const res = await post(body, { 'x-forwarded-for': `10.0.0.${++client}` })
    assert.equal(res.statusCode, status, JSON.stringify(body))
    assert.equal(res.body.order, undefined)
    assert.equal(db.orders.length, 0)
    return res
  }

  it('rejects a missing or malformed request ID', async () => {
    for (const requestId of [undefined, 'abc', 123, [orderBody().requestId]]) await rejects(orderBody({ requestId }), 400)
    await rejects('not json', 400)
    await rejects([], 400)
  })

  it('rejects bad carts', async () => {
    const item = { id: 'sample-thali', qty: 1 }
    for (const items of [[], null, [null], [{ id: 'nope', qty: 1 }], [item, item], [{ ...item, qty: 0 }], [{ ...item, qty: 21 }], [{ ...item, qty: 1.5 }], [{ ...item, qty: '1' }]])
      await rejects(orderBody({ items }), 400)
  })

  it('names each bad customer field', async () => {
    const bad = { name: 'A', phone: '123', address: 'short', date: '2099-02-30', time: '25:00', instructions: 'x'.repeat(501) }
    const res = await rejects(orderBody({ customer: bad }), 422)
    assert.deepEqual(Object.keys(res.body.errors).sort(), Object.keys(bad).sort())
  })

  it('rejects a past date', async () => {
    const res = await rejects(orderBody({ customer: { ...good, date: '2000-01-01' } }), 422)
    assert.ok(res.body.errors.date)
  })

  it('rejects other methods and non-JSON content', async () => {
    assert.equal((await call(handler, { method: 'GET' })).statusCode, 405)
    assert.equal((await post(orderBody(), { 'content-type': 'text/plain' })).statusCode, 400)
    assert.equal(db.orders.length, 0)
  })
})

describe('POST /api/orders: failures', () => {
  const unsure = (res) => {
    assert.equal(res.statusCode, 500)
    assert.equal(res.body.order, undefined)
    assert.match(res.body.message, /could not confirm/)
    assert.doesNotMatch(JSON.stringify(res.body), /secret-connection-detail/)
  }

  for (const [name, pattern] of [['lookup', /request_id = \$1$/], ['order insert', /^INSERT INTO orders/], ['history insert', /^INSERT INTO order_history/], ['commit', /^COMMIT/]]) {
    it(`reports no success when the ${name} fails, and stores nothing`, async () => {
      db.failOn(pattern)
      unsure(await post())
      assert.equal(db.orders.length, 0)
      assert.equal(db.history.length, 0)
    })
  }

  it('discards a connection that cannot even roll back', async () => {
    db.failOn(/^INSERT INTO orders/)
    db.failOn(/^ROLLBACK/)
    unsure(await post())
    assert.ok(db.released.at(-1) instanceof Error)
  })

  it('answers 503 when the database is not configured', async () => {
    delete process.env.DATABASE_URL
    const res = await post()
    assert.equal(res.statusCode, 503)
    assert.equal(db.log.length, 0)
  })

  it('still takes orders when Redis is down', async () => {
    await env.redis.close()
    assert.equal((await post()).statusCode, 201)
  })
})
