import { setPassword } from '../server/lib/admins.js'
import { secretEquals } from '../server/lib/adminAuth.js'
import { readJson, send } from '../server/lib/http.js'
import { getClientIp, rateLimit } from '../server/lib/rateLimit.js'

const MAX_PASSWORD = 200

/**
 * POST /api/admin-reset — { recoveryCode, newPassword }.
 * There is no email service on the site, so a forgotten password is reset with the
 * long ADMIN_RECOVERY_CODE kept in Vercel. Rate limited like sign-in.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(res, 405, { message: 'Method not allowed' })
  }
  const expected = process.env.ADMIN_RECOVERY_CODE ?? ''
  if (expected.length < 16) {
    return send(res, 503, { message: 'Password reset is not set up. Add ADMIN_RECOVERY_CODE (16+ characters) in Vercel.' })
  }

  try {
    const limit = await rateLimit({ scope: 'admin-reset', identifier: getClientIp(req), limit: 5, windowSeconds: 900, failOpen: false })
    if (!limit.allowed) return send(res, 429, { message: 'Too many attempts. Try again later.' })
  } catch {
    return send(res, 503, { message: 'Reset is unavailable: check the Upstash Redis configuration.' })
  }

  const body = await readJson(req)
  if (!secretEquals(String(body?.recoveryCode ?? ''), expected)) {
    return send(res, 401, { message: 'That recovery code is not correct.' })
  }
  const password = String(body?.newPassword ?? '')
  if (password.length < 1 || password.length > MAX_PASSWORD) {
    return send(res, 422, { message: `Choose a password up to ${MAX_PASSWORD} characters.` })
  }

  try {
    await setPassword(password)
  } catch (error) {
    console.error('[admin-reset] reset failed:', error?.code ?? error?.name ?? 'Error')
    return send(res, 503, { message: 'The database is not reachable. Try again in a moment.' })
  }
  return send(res, 200, { ok: true, message: 'Password changed. Sign in with your user id and the new password.' })
}
