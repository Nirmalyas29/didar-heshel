import { adminId, checkLogin, setPassword } from '../server/lib/admins.js'
import { authConfigured, clearCookie, isAdmin, sessionCookie } from '../server/lib/adminAuth.js'
import { readJson, send } from '../server/lib/http.js'
import { getClientIp, rateLimit } from '../server/lib/rateLimit.js'

const MIN_PASSWORD = 1
const MAX_PASSWORD = 200
const signInFailed = (error) => {
  console.error('[admin-session] sign-in failed:', error?.code ?? error?.name ?? 'Error')
  return { message: 'The sign-in database is not reachable. Try again in a moment.' }
}

/**
 * GET    — am I signed in?
 * POST   — { id, password } sign in.
 * PATCH  — { currentPassword, newPassword } change the password while signed in.
 * DELETE — sign out.
 */
export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearCookie())
    return send(res, 200, { ok: true })
  }
  if (!authConfigured()) {
    return send(res, 503, { message: 'Admin sign-in is not set up. Set ADMIN_SESSION_SECRET (32+ characters) in Vercel.' })
  }
  if (req.method === 'GET') return send(res, isAdmin(req) ? 200 : 401, { ok: isAdmin(req) })

  if (req.method === 'PATCH') {
    if (!isAdmin(req)) return send(res, 401, { message: 'Please sign in.' })
    const body = await readJson(req)
    const current = String(body?.currentPassword ?? '')
    const next = String(body?.newPassword ?? '')
    let known = false
    try {
      known = await checkLogin(adminId(), current)
    } catch (error) {
      return send(res, 503, signInFailed(error))
    }
    if (!known) return send(res, 401, { message: 'The current password is not correct.' })
    if (next.length < MIN_PASSWORD || next.length > MAX_PASSWORD) {
      return send(res, 422, { message: `Choose a password between ${MIN_PASSWORD} and ${MAX_PASSWORD} characters.` })
    }
    await setPassword(next)
    res.setHeader('Set-Cookie', sessionCookie())
    return send(res, 200, { ok: true })
  }

  if (req.method !== 'POST') return send(res, 405, { message: 'Method not allowed' })

  try {
    // Fails closed: without the limiter, password guessing would be unlimited.
    const limit = await rateLimit({ scope: 'admin-login', identifier: getClientIp(req), limit: 5, windowSeconds: 300, failOpen: false })
    if (!limit.allowed) return send(res, 429, { message: 'Too many attempts. Try again in a few minutes.' })
  } catch {
    return send(res, 503, { message: 'Sign-in is unavailable: check the Upstash Redis configuration.' })
  }

  const body = await readJson(req)
  let ok = false
  try {
    ok = await checkLogin(body?.id, body?.password)
  } catch (error) {
    return send(res, 503, signInFailed(error))
  }
  if (!ok) return send(res, 401, { message: 'That user id and password do not match.' })

  res.setHeader('Set-Cookie', sessionCookie())
  return send(res, 200, { ok: true })
}
