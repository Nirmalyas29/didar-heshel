import { createRes, setRedisEnv, startFakeUpstash } from './fakeUpstash.js'

/** Calls a serverless handler the way Vercel does (parsed req.body). */
export async function call(handler, { method = 'GET', url = '/', body, headers = {} } = {}) {
  const res = createRes()
  const type = body === undefined ? {} : { 'content-type': 'application/json' }
  await handler({ method, url, headers: { ...type, ...headers }, body }, res)
  return res
}

/** Sets test-only environment variables and a fake Upstash; returns a cleanup function. */
export async function setupEnv(extra = {}) {
  const values = {
    DATABASE_URL: 'postgres://test-only:test-only@127.0.0.1:1/never-contacted',
    ADMIN_ID: 'test-admin',
    ADMIN_PASSWORD: 'test-only-password',
    ADMIN_RECOVERY_CODE: 'test-only-recovery-code-0123456789',
    ADMIN_SESSION_SECRET: 'test-only-session-secret-0123456789abcdef',
    VERCEL: undefined,
    VERCEL_ENV: undefined,
    NODE_ENV: undefined,
    ...extra,
  }
  const apply = (name, value) => (value === undefined ? delete process.env[name] : (process.env[name] = value))
  const previous = Object.keys(values).map((name) => [name, process.env[name]])
  for (const [name, value] of Object.entries(values)) apply(name, value)
  const redis = await startFakeUpstash()
  const restoreRedis = setRedisEnv({ url: redis.url, token: redis.token })
  return {
    redis,
    async cleanup() {
      restoreRedis()
      for (const [name, value] of previous) apply(name, value)
      await redis.close()
    },
  }
}

export const orderBody = (overrides = {}) => ({
  requestId: '3f2b8c1a-9d4e-4f6a-8b2c-1e5d7a9c0b3f',
  items: [{ id: 'sample-thali', qty: 2 }],
  customer: { name: 'Test Person', phone: '+91 00000 00000', address: 'Test address, not a real place', date: '2099-01-01', time: '12:30', instructions: '' },
  ...overrides,
})
