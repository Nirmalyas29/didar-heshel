import { query } from './db.js'
import { ensureSchema, isMissingTable } from './schema.js'
import { MENU } from '../../frontend/src/content/menu.js'
import { mergeContent, sanitizeSection } from '../../frontend/src/lib/contentSchema.js'

/*
 * Site content lives in one row per section. The public site reads it, and so does
 * the ordering API: a price edited in the admin panel must be the price a customer
 * is charged, so the menu is taken from here rather than from the build.
 */
const TTL_MS = 30_000
let cache = { at: 0, overrides: null }

export const invalidateContent = () => {
  cache = { at: 0, overrides: null }
}

/** Saved sections only; anything not saved falls back to the copy that ships with the build. */
export async function getOverrides({ fresh = false } = {}) {
  if (!fresh && cache.overrides && Date.now() - cache.at < TTL_MS) return cache.overrides
  try {
    const { rows } = await query('SELECT key, value FROM site_content')
    const overrides = Object.fromEntries(rows.map((row) => [row.key, row.value]))
    cache = { at: Date.now(), overrides }
    return overrides
  } catch (error) {
    if (!isMissingTable(error)) throw error
    await ensureSchema()
    return {}
  }
}

/** The effective menu: built-in dishes with anything saved over them. */
export async function getMenu() {
  const overrides = await getOverrides()
  const saved = overrides?.menu
  return saved && typeof saved === 'object' ? mergeContent(MENU, saved) : MENU
}

export async function saveSection(key, value, actor = 'admin') {
  const clean = sanitizeSection(key, value)
  await ensureSchema()
  await query(
    `INSERT INTO site_content (key, value, updated_by) VALUES ($1, $2, $3)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [key, JSON.stringify(clean), actor],
  )
  invalidateContent()
  return clean
}

export async function resetSection(key) {
  await ensureSchema()
  await query('DELETE FROM site_content WHERE key = $1', [key])
  invalidateContent()
}
