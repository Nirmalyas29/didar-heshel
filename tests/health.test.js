import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it } from 'node:test'
import handler from '../api/health.js'
import { createRes, setRedisEnv, startFakeUpstash } from './helpers/fakeUpstash.js'

const call = async (method = 'GET') => {
  const res = createRes()
  await handler({ method, headers: {} }, res)
  return res
}

describe('GET /api/health', () => {
  let restoreEnv
  let fake

  beforeEach(() => {
    restoreEnv = setRedisEnv({ url: undefined, token: undefined })
  })

  afterEach(async () => {
    restoreEnv()
    await fake?.close()
    fake = undefined
  })

  it('returns 200 and redis "connected" when Redis answers PING', async () => {
    fake = await startFakeUpstash()
    setRedisEnv({ url: fake.url, token: fake.token })

    const res = await call()

    assert.equal(res.statusCode, 200)
    assert.equal(res.body.ok, true)
    assert.equal(res.body.service, 'didar-heshel-api')
    assert.equal(res.body.redis, 'connected')
    assert.equal(typeof res.body.latencyMs, 'number')
    assert.ok(!Number.isNaN(Date.parse(res.body.timestamp)))
    assert.equal(res.headers['cache-control'], 'no-store')
    assert.deepEqual(fake.commands.at(-1), ['PING'])
  })

  it('accepts HEAD', async () => {
    fake = await startFakeUpstash()
    setRedisEnv({ url: fake.url, token: fake.token })
    assert.equal((await call('HEAD')).statusCode, 200)
  })

  it('tolerates whitespace and quotes around pasted env values', async () => {
    fake = await startFakeUpstash()
    setRedisEnv({ url: `  "${fake.url}"\n`, token: ` '${fake.token}' ` })
    assert.equal((await call()).statusCode, 200)
  })

  it('returns 503 "not-configured" when env vars are missing', async () => {
    const res = await call()
    assert.equal(res.statusCode, 503)
    assert.equal(res.body.ok, false)
    assert.equal(res.body.redis, 'not-configured')
    assert.match(res.body.message, /UPSTASH_REDIS_REST_URL/)
  })

  it('returns 503 "invalid-config" for a non-HTTP (TCP) redis URL', async () => {
    setRedisEnv({ url: 'rediss://default:secret@example.upstash.io:6379', token: 'abc' })
    const res = await call()
    assert.equal(res.statusCode, 503)
    assert.equal(res.body.redis, 'invalid-config')
    assert.ok(!JSON.stringify(res.body).includes('secret'))
  })

  it('returns 503 "connection-failed" and leaks nothing when the token is wrong', async () => {
    fake = await startFakeUpstash({ token: 'right-token' })
    setRedisEnv({ url: fake.url, token: 'wrong-token-value' })

    const res = await call()

    assert.equal(res.statusCode, 503)
    assert.equal(res.body.redis, 'connection-failed')
    const text = JSON.stringify(res.body)
    assert.ok(!text.includes('wrong-token-value'))
    assert.ok(!text.includes('right-token'))
  })

  it('returns 503 "connection-failed" when Redis is unreachable', async () => {
    fake = await startFakeUpstash()
    const { url, token } = fake
    await fake.close()
    fake = undefined
    setRedisEnv({ url, token }) // port is now closed

    const res = await call()
    assert.equal(res.statusCode, 503)
    assert.equal(res.body.redis, 'connection-failed')
  })

  it('rejects other methods with 405', async () => {
    for (const method of ['POST', 'PUT', 'DELETE']) {
      const res = await call(method)
      assert.equal(res.statusCode, 405)
      assert.equal(res.headers.allow, 'GET, HEAD')
    }
  })
})
