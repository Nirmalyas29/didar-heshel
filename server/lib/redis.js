import { Redis as UpstashRedis } from '@upstash/redis'
import Redis from 'ioredis'

/*
 * Server-only Redis access. Two configurations are supported:
 *
 *   1. Upstash REST  — UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN
 *                      (or KV_REST_API_URL / KV_REST_API_TOKEN from Vercel KV)
 *   2. Any Redis URL — REDIS_URL (redis:// or rediss://), e.g. Redis Cloud
 *                      added through the Vercel Marketplace
 *
 * Credentials must never be imported into, or exposed to, the frontend
 * (no VITE_ variables).
 */

export class RedisConfigError extends Error {
  constructor(status) {
    super(`Redis is ${status}`)
    this.name = 'RedisConfigError'
    this.status = status
  }
}

// Tolerate stray whitespace/quotes when values are pasted into dashboards.
const clean = (value) => (value ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim()

function restCredentials() {
  return {
    url: clean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL),
    token: clean(
      process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN ?? process.env.REDIS_TOKEN,
    ),
  }
}

function tcpUrl() {
  const url = clean(process.env.REDIS_URL)
  return /^rediss?:\/\//i.test(url) ? url : ''
}

/** Returns 'ok' | 'not-configured' | 'invalid-config'. */
export function redisConfigStatus() {
  const { url, token } = restCredentials()
  if (url && token) return /^https?:\/\//i.test(url) ? 'ok' : 'invalid-config'
  if (tcpUrl()) return 'ok'
  return 'not-configured'
}

/**
 * Mirrors the subset of the @upstash/redis API this app uses, on top of a
 * standard Redis connection. Upstash JSON-serialises values transparently,
 * so the adapter does the same.
 */
class NodeRedisAdapter {
  constructor(url) {
    this.client = new Redis(url, {
      connectTimeout: 5000,
      maxRetriesPerRequest: 2,
      retryStrategy: (times) => Math.min(times * 200, 2000),
    })
    // ioredis throws on an unhandled 'error' event; failures surface per command.
    this.client.on('error', () => {})
  }

  async get(key) {
    const raw = await this.client.get(key)
    if (raw === null || raw === undefined) return null
    try {
      return JSON.parse(raw)
    } catch {
      return raw
    }
  }

  async set(key, value, options = {}) {
    const raw = typeof value === 'string' ? value : JSON.stringify(value)
    if (options.ex) return this.client.set(key, raw, 'EX', options.ex)
    if (options.px) return this.client.set(key, raw, 'PX', options.px)
    return this.client.set(key, raw)
  }

  async del(...keys) {
    return this.client.del(...keys)
  }

  async expire(key, seconds, mode) {
    return mode ? this.client.expire(key, seconds, mode) : this.client.expire(key, seconds)
  }

  async ping() {
    return this.client.ping()
  }

  pipeline() {
    const pipeline = this.client.pipeline()
    const chain = {
      incr: (key) => {
        pipeline.incr(key)
        return chain
      },
      expire: (key, seconds, mode) => {
        if (mode) pipeline.expire(key, seconds, mode)
        else pipeline.expire(key, seconds)
        return chain
      },
      exec: async () => {
        const rows = await pipeline.exec()
        if (!rows) return []
        return rows.map(([error, result]) => {
          if (error) throw error
          return result
        })
      },
    }
    return chain
  }
}

let cached = { key: '', client: null }

/** Shared client, reused across warm invocations. Throws RedisConfigError when not usable. */
export function getRedis() {
  const status = redisConfigStatus()
  if (status !== 'ok') throw new RedisConfigError(status)

  const rest = restCredentials()
  const tcp = tcpUrl()
  const useRest = Boolean(rest.url && rest.token)
  const key = useRest ? `rest\n${rest.url}\n${rest.token}` : `tcp\n${tcp}`

  if (cached.key !== key) {
    cached = {
      key,
      client: useRest
        ? // One quick retry: serverless functions should fail fast, not hang.
          new UpstashRedis({ url: rest.url, token: rest.token, retry: { retries: 1, backoff: () => 150 } })
        : new NodeRedisAdapter(tcp),
    }
  }
  return cached.client
}
