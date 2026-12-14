import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE = 'dh_admin'
const HOURS = 8

// The password length is the owner's call: any non-empty password is accepted,
// and guessing is held back by the sign-in rate limit (5 tries per 5 minutes).
// The session secret only has to be long enough to make the signature strong.
export const authConfigured = () =>
  (process.env.ADMIN_PASSWORD?.length ?? 0) >= 1 && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32

const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())
// The password is part of the key, so changing it signs everyone out.
const sign = (value) => createHmac('sha256', process.env.ADMIN_SESSION_SECRET + process.env.ADMIN_PASSWORD).update(value).digest('base64url')
const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${process.env.VERCEL || process.env.VERCEL_ENV || process.env.NODE_ENV === 'production' ? '; Secure' : ''}`

export const checkPassword = (password) => authConfigured() && typeof password === 'string' && same(password, process.env.ADMIN_PASSWORD)

export function sessionCookie(now = Date.now()) {
  const expires = String(now + HOURS * 3600_000)
  return cookie(`${expires}.${sign(expires)}`, HOURS * 3600)
}
export const clearCookie = () => cookie('', 0)

export function isAdmin(req, now = Date.now()) {
  if (!authConfigured()) return false
  const value = String(req.headers.cookie ?? '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1]
  const [expires, mac] = value?.split('.') ?? []
  return Boolean(mac) && Number(expires) > now && same(mac, sign(expires))
}
