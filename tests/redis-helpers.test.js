import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import { cacheGetOrSet, cacheInvalidate } from '../server/lib/cache.js'
import { makeKey } from '../server/lib/keys.js'
import { getClientIp, rateLimit } from '../server/lib/rateLimit.js'
import { cartStore, sessionStore, TTL } from '../server/lib/tempStore.js'
import { setRedisEnv, startFakeUpstash } from './helpers/fakeUpstash.js'

let fake
let restoreEnv
let previousVercelEnv

beforeEach(async () => {
  // Key names include VERCEL_ENV; isolate the suite from the ambient environment
  // (it is set under `vercel dev`, on Vercel builds and in some CI systems).
  previousVercelEnv = process.env.VERCEL_ENV
  delete process.env.VERCEL_ENV
  fake = await startFakeUpstash()
  restoreEnv = setRedisEnv({ url: fake.url, token: fake.token })
})

afterEach(async () => {
  restoreEnv()
  if (previousVercelEnv === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = previousVercelEnv
  await fake?.close()
})

describe('keys', () => {
  it('namespaces by Vercel environment', () => {
    assert.equal(makeKey('cart', 'abc'), 'dh:local:cart:abc')
    process.env.VERCEL_ENV = 'production'
    try {
      assert.equal(makeKey('cart', 'abc'), 'dh:production:cart:abc')
    } finally {
      delete process.env.VERCEL_ENV
    }
  })
})

describe('cacheGetOrSet', () => {
  it('loads once, then serves from Redis', async () => {
    let loads = 0
    const loader = async () => {
      loads += 1
      return { items: ['ilish', 'kosha mangsho'], n: loads }
    }

    const first = await cacheGetOrSet('menu', 60, loader)
    const second = await cacheGetOrSet('menu', 60, loader)

    assert.equal(loads, 1)
    assert.deepEqual(second, first)
    assert.ok(fake.data.get(makeKey('cache', 'menu')).expiresAt > Date.now())
  })

  it('reloads after invalidation', async () => {
    let loads = 0
    const loader = async () => ++loads
    await cacheGetOrSet('k', 60, loader)
    await cacheInvalidate('k')
    await cacheGetOrSet('k', 60, loader)
    assert.equal(loads, 2)
  })

  it('still returns the loader result when Redis is down', async () => {
    await fake.close()
    assert.equal(await cacheGetOrSet('k', 60, async () => 'fresh'), 'fresh')
  })
})

describe('rateLimit', () => {
  const opts = { scope: 'test', identifier: '1.2.3.4', limit: 3, windowSeconds: 60 }

  it('allows up to the limit, then blocks', async () => {
    const results = []
    for (let i = 0; i < 5; i++) results.push(await rateLimit(opts))

    assert.deepEqual(results.map((r) => r.allowed), [true, true, true, false, false])
    assert.deepEqual(results.map((r) => r.remaining), [2, 1, 0, 0, 0])
    assert.ok(results[0].resetSeconds >= 1 && results[0].resetSeconds <= 60)
  })

  it('sets an expiry on the counter exactly once (never leaves a key without TTL)', async () => {
    await rateLimit(opts)
    await rateLimit(opts)
    const [, entry] = [...fake.data].find(([key]) => key.startsWith('dh:local:rl:test:1.2.3.4:'))
    assert.ok(entry.expiresAt, 'counter must expire')
  })

  it('tracks identifiers independently', async () => {
    await rateLimit({ ...opts, limit: 1 })
    assert.equal((await rateLimit({ ...opts, limit: 1 })).allowed, false)
    assert.equal((await rateLimit({ ...opts, limit: 1, identifier: '5.6.7.8' })).allowed, true)
  })

  it('fails open when Redis is down, unless failOpen is false', async () => {
    await fake.close()
    const open = await rateLimit(opts)
    assert.equal(open.allowed, true)
    assert.equal(open.degraded, true)
    await assert.rejects(rateLimit({ ...opts, failOpen: false }))
  })

  it('reads the client IP from proxy headers', () => {
    assert.equal(getClientIp({ headers: { 'x-forwarded-for': '9.9.9.9, 10.0.0.1' } }), '9.9.9.9')
    assert.equal(getClientIp({ headers: { 'x-real-ip': '8.8.8.8' } }), '8.8.8.8')
    assert.equal(getClientIp({ headers: {} }), 'unknown')
  })
})

describe('tempStore (cart / session)', () => {
  const id = 'guest_ABC12345'

  it('round-trips a cart with a TTL, then deletes it', async () => {
    const cart = { items: [{ sku: 'ilish-paturi', qty: 2 }], note: 'কম ঝাল' }
    await cartStore.set(id, cart)

    assert.deepEqual(await cartStore.get(id), cart)
    const ttlMs = fake.data.get(makeKey('cart', id)).expiresAt - Date.now()
    assert.ok(ttlMs > (TTL.cart - 5) * 1000 && ttlMs <= TTL.cart * 1000)

    await cartStore.delete(id)
    assert.equal(await cartStore.get(id), null)
  })

  it('keeps carts and sessions in separate namespaces', async () => {
    await cartStore.set(id, { a: 1 })
    await sessionStore.set(id, { b: 2 })
    assert.deepEqual(await cartStore.get(id), { a: 1 })
    assert.deepEqual(await sessionStore.get(id), { b: 2 })
    assert.ok(fake.data.has(makeKey('session', id)))
  })

  it('touch() extends expiry and reports missing keys', async () => {
    await sessionStore.set(id, { u: 1 }, 10)
    assert.equal(await sessionStore.touch(id), true)
    const ttlMs = fake.data.get(makeKey('session', id)).expiresAt - Date.now()
    assert.ok(ttlMs > 60 * 60 * 1000, 'expiry should be extended to the session default')
    assert.equal(await sessionStore.touch('missing_ID_123'), false)
  })

  it('rejects ids that could escape the key namespace', async () => {
    for (const bad of ['short', 'has:colon_12345', 'has space 12345', '../../etc/passwd', 'x'.repeat(65), 123, null]) {
      await assert.rejects(cartStore.get(bad), TypeError)
    }
  })
})
