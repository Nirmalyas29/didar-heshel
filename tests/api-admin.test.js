import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it, mock } from 'node:test'
import adminOrders from '../api/admin-orders.js'
import session from '../api/admin-session.js'
import orders from '../api/orders.js'
import { sessionCookie } from '../server/lib/adminAuth.js'
import { call, orderBody, setupEnv } from './helpers/api.js'
import { startFakeDb } from './helpers/fakeDb.js'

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

const cookie = () => sessionCookie().split(';')[0]
const admin = (options = {}) => call(adminOrders, { ...options, headers: { cookie: cookie(), ...options.headers } })
const list = (query) => admin({ url: `/api/admin-orders?${new URLSearchParams(query)}` })
const listQuery = () => db.log.findLast((q) => q.sql.includes('ORDER BY created_at DESC'))
const placeOrder = async () => (await call(orders, { method: 'POST', body: orderBody() })).body.order
const login = (password, id = 'test-admin') => call(session, { method: 'POST', body: { id, password } })

describe('admin sign-in', () => {
  it('sets an HttpOnly, SameSite cookie that opens the order API', async () => {
    const res = await login('test-only-password')
    assert.equal(res.statusCode, 200)
    const header = res.headers['set-cookie']
    assert.match(header, /HttpOnly; SameSite=Strict/)
    assert.doesNotMatch(header, /Secure|test-only/)
    const next = await call(adminOrders, { url: '/api/admin-orders', headers: { cookie: header.split(';')[0] } })
    assert.equal(next.statusCode, 200)
  })

  it('stores only a hash of the password, never the password', async () => {
    await login('test-only-password')
    assert.equal(db.admins.length, 1)
    assert.match(db.admins[0].password_hash, /^scrypt\$/)
    assert.doesNotMatch(db.admins[0].password_hash, /test-only-password/)
  })

  for (const name of ['VERCEL', 'VERCEL_ENV', 'NODE_ENV']) {
    it(`marks the cookie Secure when ${name} shows a deployment`, async () => {
      process.env[name] = name === 'VERCEL' ? '1' : 'production'
      assert.match(sessionCookie(), /; Secure$/)
    })
  }

  it('rejects a wrong password, a wrong user id, or a missing one', async () => {
    const attempts = [['wrong'], ['', 'test-admin'], ['test-only-password', 'someone-else'], [12]]
    for (const [password, id] of attempts) {
      const res = await call(session, { method: 'POST', body: { id: id ?? 'test-admin', password } })
      assert.equal(res.statusCode, 401, JSON.stringify([id, password]))
      assert.equal(res.headers['set-cookie'], undefined)
    }
  })

  it('locks out after five attempts, even with the right password', async () => {
    for (let i = 0; i < 5; i++) await login('wrong')
    assert.equal((await login('test-only-password')).statusCode, 429)
  })

  it('fails closed when Redis is down', async () => {
    await env.redis.close()
    assert.equal((await login('test-only-password')).statusCode, 503)
  })

  it('accepts the password the owner set, however short', async () => {
    process.env.ADMIN_PASSWORD = 'short'
    assert.equal((await login('short')).statusCode, 200)
  })

  it('refuses to open without a password to seed or a signing secret', async () => {
    delete process.env.ADMIN_PASSWORD
    assert.equal((await login('test-only-password')).statusCode, 401)
    assert.equal((await call(adminOrders)).statusCode, 401)

    process.env.ADMIN_PASSWORD = 'test-only-password'
    process.env.ADMIN_SESSION_SECRET = 'too-short'
    assert.equal((await login('test-only-password')).statusCode, 503)
    process.env.ADMIN_SESSION_SECRET = 'test-only-session-secret-0123456789abcdef'
  })

  it('changes the password while signed in', async () => {
    const change = (body) => call(session, { method: 'PATCH', headers: { cookie: cookie() }, body })
    assert.equal((await change({ currentPassword: 'nope', newPassword: 'new-password' })).statusCode, 401)
    assert.equal((await change({ currentPassword: 'test-only-password', newPassword: 'new-password' })).statusCode, 200)
    assert.equal((await login('test-only-password')).statusCode, 401)
    assert.equal((await login('new-password')).statusCode, 200)
  })

  it('reports session state and clears the cookie on sign-out', async () => {
    assert.equal((await call(session)).statusCode, 401)
    assert.equal((await call(session, { headers: { cookie: cookie() } })).statusCode, 200)
    assert.match((await call(session, { method: 'DELETE' })).headers['set-cookie'], /Max-Age=0/)
  })

  it('gives no data and runs no SQL without a valid session', async () => {
    const expired = sessionCookie(0).split(';')[0]
    for (const value of [undefined, 'dh_admin=1.abc', `${cookie()}x`, expired]) {
      for (const method of ['GET', 'PATCH']) {
        const res = await call(adminOrders, { method, url: '/api/admin-orders', headers: value ? { cookie: value } : {}, body: {} })
        assert.equal(res.statusCode, 401)
      }
    }
    assert.equal(db.log.length, 0)
  })
})

describe('GET /api/admin-orders: filtering', () => {
  it('binds every filter as a parameter', async () => {
    await list({ q: "O'Brien%_", status: 'ready', from: '2026-12-01', to: '2026-12-14' })
    const { sql, params } = listQuery()
    assert.match(sql, /\(customer_name ILIKE \$1 OR phone ILIKE \$1 OR id ILIKE \$1\) AND status = \$2/)
    assert.match(sql, /created_at >= \(\$3::date::timestamp AT TIME ZONE 'Asia\/Kolkata'\)/)
    assert.match(sql, /created_at < \(\(\$4::date \+ 1\)::timestamp AT TIME ZONE 'Asia\/Kolkata'\)/)
    assert.deepEqual(params, ["%O'Brien\\%\\_%", 'ready', '2026-12-01', '2026-12-14'])
  })

  it('also matches phone numbers on their digits', async () => {
    await list({ q: '98300 00000' })
    assert.match(listQuery().sql, /regexp_replace\(phone, '\[\^0-9\]', '', 'g'\) LIKE \$2/)
    assert.deepEqual(listQuery().params, ['%98300 00000%', '%9830000000%'])
  })

  it('rejects unknown statuses and impossible dates instead of showing everything', async () => {
    for (const query of [{ status: 'paid' }, { status: 'toString' }, { from: '2026-02-30' }, { to: 'yesterday' }, { from: '0000-01-01' }])
      assert.equal((await list(query)).statusCode, 400, JSON.stringify(query))
    assert.equal(db.log.length, 0)
  })

  it('pages fifty at a time', async () => {
    db.orders = Array.from({ length: 51 }, (_, i) => ({ id: `DH-${i}` }))
    const first = await list({})
    assert.equal(first.body.orders.length, 50)
    assert.equal(first.body.hasMore, true)
    const second = await list({ page: '2' })
    assert.equal(second.body.orders.length, 1)
    assert.equal(second.body.hasMore, false)
    assert.equal((await list({ page: '-4' })).body.page, 1)
  })

  it('returns one order with its history, or 404', async () => {
    const order = await placeOrder()
    const res = await list({ id: order.id })
    assert.equal(res.body.order.id, order.id)
    assert.equal(res.body.history.length, 1)
    assert.equal((await list({ id: 'DH-NONE' })).statusCode, 404)
    assert.equal((await list({ id: 'bad\0id' })).statusCode, 404)
  })

  it('hides database errors', async () => {
    db.failOn(/ORDER BY created_at/)
    const res = await list({})
    assert.equal(res.statusCode, 500)
    assert.doesNotMatch(JSON.stringify(res.body), /secret-connection-detail/)
  })
})

describe('PATCH /api/admin-orders: status updates', () => {
  const patch = (body) => admin({ method: 'PATCH', body })

  it('changes the status and records who did it', async () => {
    const order = await placeOrder()
    const res = await patch({ id: order.id, from: 'pending', status: 'confirmed' })
    assert.equal(res.statusCode, 200)
    assert.equal(db.orders[0].status, 'confirmed')
    assert.deepEqual(db.history.at(-1).actor, 'admin')
    assert.equal(db.history.length, 2)
  })

  it('refuses a stale change with 409 and writes no history', async () => {
    const order = await placeOrder()
    await patch({ id: order.id, from: 'pending', status: 'cancelled' })
    const res = await patch({ id: order.id, from: 'pending', status: 'confirmed' })
    assert.equal(res.statusCode, 409)
    assert.equal(db.orders[0].status, 'cancelled')
    assert.equal(db.history.length, 2)
  })

  it('answers 404 for an unknown order', async () => {
    assert.equal((await patch({ id: 'DH-NONE', from: 'pending', status: 'ready' })).statusCode, 404)
  })

  it('rejects invalid changes', async () => {
    for (const body of [{}, { id: 'DH-1', from: 'pending', status: 'pending' }, { id: 'DH-1', from: 'pending', status: 'paid' }, { id: 1, from: 'pending', status: 'ready' }, { id: 'DH-1', status: 'ready' }])
      assert.equal((await patch(body)).statusCode, 400, JSON.stringify(body))
    assert.equal(db.log.length, 0)
  })

  for (const [name, pattern] of [['update', /^UPDATE orders/], ['history insert', /^INSERT INTO order_history \(order_id, status, actor\) VALUES \(\$1, \$2/], ['commit', /^COMMIT/]]) {
    it(`leaves the status unchanged when the ${name} fails`, async () => {
      const order = await placeOrder()
      db.failOn(pattern)
      const res = await patch({ id: order.id, from: 'pending', status: 'confirmed' })
      assert.equal(res.statusCode, 500)
      assert.equal(db.orders[0].status, 'pending')
      assert.equal(db.history.length, 1)
    })
  }

  it('rejects other methods', async () => {
    assert.equal((await admin({ method: 'DELETE' })).statusCode, 405)
  })
})
