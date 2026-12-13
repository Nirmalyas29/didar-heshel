import { makeKey } from './keys.js'
import { getRedis } from './redis.js'

/** Best-effort client IP behind Vercel's proxy. */
export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded
  return (first?.split(',')[0] || req.headers?.['x-real-ip'] || 'unknown').trim()
}

/**
 * Fixed-window rate limiter backed by Redis (INCR + EXPIRE NX in one pipeline).
 *
 *   const result = await rateLimit({ scope: 'login', identifier: getClientIp(req), limit: 10, windowSeconds: 60 })
 *   if (!result.allowed) return res.status(429).json({ ok: false, message: 'Too many requests' })
 *
 * Fails open by default: if Redis is unreachable the request is allowed and
 * `degraded: true` is returned. Pass `failOpen: false` for sensitive routes.
 */
export async function rateLimit({ scope, identifier, limit, windowSeconds, failOpen = true }) {
  const windowMs = windowSeconds * 1000
  const now = Date.now()
  const bucket = Math.floor(now / windowMs)
  const resetSeconds = Math.max(1, Math.ceil(((bucket + 1) * windowMs - now) / 1000))

  try {
    const key = makeKey('rl', scope, identifier, bucket)
    const pipeline = getRedis().pipeline()
    pipeline.incr(key)
    pipeline.expire(key, windowSeconds, 'NX')
    const [count] = await pipeline.exec()

    return { allowed: count <= limit, limit, remaining: Math.max(0, limit - count), resetSeconds, degraded: false }
  } catch (error) {
    if (!failOpen) throw error
    return { allowed: true, limit, remaining: limit, resetSeconds, degraded: true }
  }
}

/** Standard rate-limit response headers. */
export function setRateLimitHeaders(res, result) {
  res.setHeader('X-RateLimit-Limit', String(result.limit))
  res.setHeader('X-RateLimit-Remaining', String(result.remaining))
  res.setHeader('Retry-After', String(result.resetSeconds))
}
