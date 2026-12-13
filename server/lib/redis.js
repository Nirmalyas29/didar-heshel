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

// Upstash's TCP URL is rediss://default:<token>@<host>:6379. The same token
// works against the REST endpoint at https://<host>, so derive it when only
// REDIS_URL was injected by the Vercel integration.
function fromRedisUrl(raw) {
  const value = clean(raw)
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return { url: value, token: '' }
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'redis:' && parsed.protocol !== 'rediss:') return null
    return {
      url: `https://${parsed.hostname}`,
      token: decodeURIComponent(parsed.password || parsed.username || ''),
    }
  } catch {
    return null
  }
}

function readEnv() {
  const directUrl = clean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL)
  const directToken = clean(
    process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? process.env.REDIS_TOKEN,
  )
  if (directUrl && directToken) return { url: directUrl, token: directToken }

  const derived = fromRedisUrl(process.env.REDIS_URL)
  return {
    url: directUrl || derived?.url || '',
    token: directToken || derived?.token || '',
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
