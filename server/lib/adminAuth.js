import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE = 'dh_admin'
const HOURS = 8

/*
 * Passwords are stored (hashed) in PostgreSQL and checked by server/lib/admins.js.
 * Only the signing secret is needed here: without it no session cookie could be
 * trusted, so admin screens report "not set up" rather than open.
 */
export const authConfigured = () => (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32

/** Constant-time comparison of two secrets of any length. */
export const secretEquals = (a, b) =>
  typeof a === 'string' && typeof b === 'string' && a.length > 0 && timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

const sign = (value) => createHmac('sha256', process.env.ADMIN_SESSION_SECRET ?? '').update(value).digest('base64url')
const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${process.env.VERCEL || process.env.VERCEL_ENV || process.env.NODE_ENV === 'production' ? '; Secure' : ''}`

export function sessionCookie(now = Date.now()) {
  const expires = String(now + HOURS * 3600_000)
  return cookie(`${expires}.${sign(expires)}`, HOURS * 3600)
}
export const clearCookie = () => cookie('', 0)

export function isAdmin(req, now = Date.now()) {
  if (!authConfigured()) return false
  const value = String(req.headers.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1]
  const [expires, mac] = value?.split('.') ?? []
  return Boolean(mac) && Number(expires) > now && secretEquals(mac, sign(expires))
}
