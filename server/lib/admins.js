import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { query } from './db.js'
import { ensureSchema, isMissingTable } from './schema.js'

/*
 * Admin accounts live in PostgreSQL, so the password can be changed or reset from
 * the panel without a redeploy. ADMIN_ID + ADMIN_PASSWORD in Vercel only seed the
 * first account; after that the stored hash is the source of truth.
 */
const SCRYPT = promisify(scrypt)
const PARAMS = { N: 16384, r: 8, p: 1 }
const KEY_BYTES = 64

/** The account id the site manages. Set ADMIN_ID in Vercel to choose it. */
export const adminId = () => process.env.ADMIN_ID?.trim() || 'admin'

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await SCRYPT(password, salt, KEY_BYTES, PARAMS)
  return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString('base64')}$${key.toString('base64')}`
}

export async function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') return false
  const [scheme, n, r, p, salt, hash] = stored.split('$')
  if (scheme !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'base64')
  try {
    const actual = await SCRYPT(password, Buffer.from(salt, 'base64'), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    })
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  } catch {
    return false
  }
}

/**
 * The account row for ADMIN_ID, creating it from the Vercel variables on first use.
 * Returns null when there is no account and no password to seed one with.
 */
export async function ensureAdmin() {
  const id = adminId()
  const existing = async () => (await query('SELECT id, password_hash FROM admin_users WHERE id = $1', [id])).rows[0]
  try {
    const row = await existing()
    if (row) return row
    const seed = process.env.ADMIN_PASSWORD ?? ''
    if (!seed) return null
    const inserted = await query(
      `INSERT INTO admin_users (id, password_hash) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING RETURNING id, password_hash`,
      [id, await hashPassword(seed)],
    )
    return inserted.rows[0] ?? (await existing())
  } catch (error) {
    if (!isMissingTable(error)) throw error
    await ensureSchema()
    return ensureAdmin()
  }
}

/** True only for the configured id and its stored password. */
export async function checkLogin(id, password) {
  if (typeof id !== 'string' || typeof password !== 'string') return false
  if (id.trim() !== adminId() || !password) return false
  const account = await ensureAdmin()
  if (!account) return false
  return verifyPassword(password, account.password_hash)
}

/** Stores a new password for the managed account, creating it if needed. */
export async function setPassword(password) {
  await ensureSchema()
  const hash = await hashPassword(password)
  await query(
    `INSERT INTO admin_users (id, password_hash) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = now()`,
    [adminId(), hash],
  )
}
