import { makeKey } from './keys.js'
import { getRedis } from './redis.js'

/**
 * Temporary state in Redis — guest carts and session-related data.
 * Everything here expires. Permanent data (orders, menus, customers) belongs
 * in PostgreSQL, never in Redis.
 */

/** Default lifetimes, in seconds. Adjust here. */
export const TTL = {
  cart: 60 * 60 * 24 * 7, // 7 days
  session: 60 * 60 * 24, // 24 hours
}

// IDs become part of a Redis key, so only allow opaque, key-safe tokens.
const ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/

function keyFor(namespace, id) {
  if (!(namespace in TTL)) throw new TypeError(`Unknown namespace: ${namespace}`)
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) throw new TypeError('Invalid id')
  return makeKey(namespace, id)
}

function createStore(namespace) {
  return {
    /** Returns the stored value, or null when missing/expired. */
    async get(id) {
      return (await getRedis().get(keyFor(namespace, id))) ?? null
    },
    /** Stores a JSON-serialisable value and (re)starts its expiry. */
    async set(id, value, ttlSeconds = TTL[namespace]) {
      await getRedis().set(keyFor(namespace, id), value, { ex: ttlSeconds })
    },
    /** Extends the expiry without changing the value. Returns false if the key no longer exists. */
    async touch(id, ttlSeconds = TTL[namespace]) {
      return (await getRedis().expire(keyFor(namespace, id), ttlSeconds)) === 1
    },
    async delete(id) {
      await getRedis().del(keyFor(namespace, id))
    },
  }
}

export const cartStore = createStore('cart')
export const sessionStore = createStore('session')
