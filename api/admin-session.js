import { authConfigured, checkPassword, clearCookie, isAdmin, sessionCookie } from '../server/lib/adminAuth.js'
import { readJson, send } from '../server/lib/http.js'
import { getClientIp, rateLimit } from '../server/lib/rateLimit.js'

/** GET: am I signed in? POST {password}: sign in. DELETE: sign out. */
export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearCookie())
    return send(res, 200, { ok: true })
  }
  if (!authConfigured()) return send(res, 503, { message: 'Admin sign-in is not set up. Set ADMIN_PASSWORD (12+ characters) and ADMIN_SESSION_SECRET (32+).' })
  if (req.method === 'GET') return send(res, isAdmin(req) ? 200 : 401, { ok: isAdmin(req) })
  if (req.method !== 'POST') return send(res, 405, { message: 'Method not allowed' })

  try {
    // Fails closed: without the limiter, password guessing would be unlimited.
    const limit = await rateLimit({ scope: 'admin-login', identifier: getClientIp(req), limit: 5, windowSeconds: 300, failOpen: false })
    if (!limit.allowed) return send(res, 429, { message: 'Too many attempts. Try again in a few minutes.' })
  } catch {
    return send(res, 503, { message: 'Sign-in is unavailable: check the Upstash Redis configuration.' })
  }
  if (!checkPassword((await readJson(req))?.password)) return send(res, 401, { message: 'Incorrect password.' })
  res.setHeader('Set-Cookie', sessionCookie())
  return send(res, 200, { ok: true })
}
