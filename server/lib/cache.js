import { makeKey } from './keys.js'
import { getRedis } from './redis.js'

/**
 * Read-through cache. Redis problems never break the request: on any Redis
 * error the loader result is returned uncached.
 * `null`/`undefined` results are not cached.
 */
export async function cacheGetOrSet(key, ttlSeconds, loader) {
  const fullKey = makeKey('cache', key)

  try {
    const hit = await getRedis().get(fullKey)
    if (hit !== null && hit !== undefined) return hit
  } catch {
    // fall through to the loader
  }

  const value = await loader()

  if (value !== null && value !== undefined) {
    try {
      await getRedis().set(fullKey, value, { ex: ttlSeconds })
    } catch {
      // caching is best-effort
    }
  }
  return value
}

/** Drop a cached entry (e.g. after a menu update). Best-effort. */
export async function cacheInvalidate(key) {
  try {
    await getRedis().del(makeKey('cache', key))
  } catch {
    // best-effort
  }
}
