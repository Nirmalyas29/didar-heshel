import { query } from './db.js'
import { ensureSchema, isMissingTable } from './schema.js'
import { HOME } from '../../frontend/src/content/home.js'
import { MENU } from '../../frontend/src/content/menu.js'
import { orderableMenu } from '../../frontend/src/lib/homeMenu.js'
import { mergeContent, sanitizeSection } from '../../frontend/src/lib/contentSchema.js'

// Saved content from before the English brand spelling changed may still say the
// old name. It is fixed as it is read, without rewriting the database unless an
// admin saves that section again.
const OLD_BRAND = /heshel/gi
const fixBrand = (value) =>
  typeof value === 'string'
    ? value.replace(OLD_BRAND, (word) => (word === word.toUpperCase() ? 'HENSEL' : word === word.toLowerCase() ? 'hensel' : 'Hensel'))
    : value
function fixBrandDeep(value) {
  if (typeof value === 'string') return fixBrand(value)
  if (Array.isArray(value)) return value.map(fixBrandDeep)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fixBrandDeep(item)]))
  return value
}

/*
 * Site content lives in one row per section. The public site reads it, and so does
 * the ordering API: a price edited in the admin panel must be the price a customer
 * is charged, so the menu is taken from here rather than from the build.
 */
/** Saved sections only; reads go to the database so serverless instances cannot serve stale edits. */
export async function getOverrides() {
  try {
    const { rows } = await query('SELECT key, value FROM site_content')
    return Object.fromEntries(rows.map((row) => [row.key, fixBrandDeep(row.value)]))
  } catch (error) {
    if (!isMissingTable(error)) throw error
    await ensureSchema()
    return {}
  }
}

/** The effective orderable catalog: menu dishes plus the dishes shown on the home page. */
export async function getMenu() {
  const overrides = await getOverrides()
  const savedMenu = overrides?.menu
  const savedHome = overrides?.home
  const menu = savedMenu && typeof savedMenu === 'object' ? mergeContent(MENU, savedMenu) : MENU
  const home = savedHome && typeof savedHome === 'object' ? mergeContent(HOME, savedHome) : HOME
  return orderableMenu(menu, home)
}

export async function saveSection(key, value, actor = 'admin') {
  const clean = fixBrandDeep(sanitizeSection(key, value))
  await ensureSchema()
  await query(
    `INSERT INTO site_content (key, value, updated_by) VALUES ($1, $2, $3)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()`,
    [key, JSON.stringify(clean), actor],
  )
  return clean
}

export async function resetSection(key) {
  await ensureSchema()
  await query('DELETE FROM site_content WHERE key = $1', [key])
}
