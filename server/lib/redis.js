import { Redis } from '@upstash/redis'

/*
 * Server-only Upstash Redis access. Credentials come from
 * UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN, or the names created by
 * Vercel's Upstash Marketplace integration (KV_REST_API_URL / KV_REST_API_TOKEN).
 * They must never be imported into, or exposed to, the frontend (no VITE_ vars).
 */

export class RedisConfigError extends Error {
  constructor(status) {
    super(`Upstash Redis is ${status}`)
    this.name = 'RedisConfigError'
    this.status = status
  }
}

// Tolerate stray whitespace/quotes when values are pasted into dashboards.
const clean = (value) => (value ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim()

function readEnv() {
  return {
    // Vercel's Upstash integration exposes the same REST credentials as KV_*.
    url: clean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL),
    token: clean(process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN),
  }
}

/** Returns 'ok' | 'not-configured' | 'invalid-config' (e.g. a redis:// URL instead of the REST https:// URL). */
export function redisConfigStatus() {
  const { url, token } = readEnv()
  if (!url || !token) return 'not-configured'
  if (!/^https?:\/\//i.test(url)) return 'invalid-config'
  return 'ok'
}

let cached = { key: '', client: null }

/** Shared client, reused across warm invocations. Throws RedisConfigError when not usable. */
export function getRedis() {
  const status = redisConfigStatus()
  if (status !== 'ok') throw new RedisConfigError(status)

  const { url, token } = readEnv()
  const key = `${url}\n${token}`
  if (cached.key !== key) {
    cached = {
      key,
      // One quick retry: serverless functions should fail fast, not hang.
      client: new Redis({ url, token, retry: { retries: 1, backoff: () => 150 } }),
    }
  }
  return cached.client
}
