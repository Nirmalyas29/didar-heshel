import { createHash } from 'node:crypto'
import { isAdmin } from '../server/lib/adminAuth.js'
import { query } from '../server/lib/db.js'
import { readJson, send } from '../server/lib/http.js'
import { ensureSchema, isMissingTable } from '../server/lib/schema.js'

// The browser shrinks every photo to a few hundred KB; this leaves generous headroom (target maximum 1.5 MB)
// and stops anything that skipped the conversion.
const MAX_BYTES = 1_500_000
// base64 is 4/3 the size of the bytes, plus the JSON wrapper.
const MAX_BODY = Math.ceil((MAX_BYTES * 4) / 3) + 1_000
const ID = /^[a-f0-9]{32}$/

/** A WebP file really starts with RIFF....WEBP and its RIFF length matches the bytes received. */
const isWebp = (bytes) =>
  bytes.length > 30 && bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP' && bytes.readUInt32LE(4) + 8 <= bytes.length

const idFrom = (req) => new URL(req.url, 'http://localhost').searchParams.get('id') ?? ''

/**
 * GET    ?id= — one uploaded photo (public: the website shows it). The id is a hash of the bytes, so it can be cached for good.
 * POST        — { data: base64 WebP } from a signed-in admin; answers { url }.
 * DELETE ?id= — a signed-in admin removes a photo, unless saved site content still uses it.
 */
export default async function handler(req, res) {
  try {
    if (req.method === 'GET' || req.method === 'HEAD') {
      const id = idFrom(req)
      if (!ID.test(id)) return send(res, 404, { message: 'Not found' })
      const { rows } = await query('SELECT bytes FROM images WHERE id = $1', [id])
      if (!rows.length) return send(res, 404, { message: 'Not found' })
      res.setHeader('Content-Type', 'image/webp')
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      return res.status(200).end(rows[0].bytes)
    }

    if (req.method !== 'POST' && req.method !== 'DELETE') {
      res.setHeader('Allow', 'GET, HEAD, POST, DELETE')
      return send(res, 405, { message: 'Method not allowed' })
    }
    if (!isAdmin(req)) return send(res, 401, { message: 'Please sign in.' })

    if (req.method === 'DELETE') {
      const id = idFrom(req)
      if (!ID.test(id)) return send(res, 422, { message: 'That is not a photo id.' })
      // Shared photos are safe: identical files get the same id, so one that is still used anywhere is kept.
      const result = await query(
        'DELETE FROM images WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM site_content WHERE value::text LIKE $2)',
        [id, `%/api/images?id=${id}%`],
      )
      return send(res, 200, { deleted: result.rowCount > 0 })
    }

    const body = await readJson(req, MAX_BODY)
    const bytes = Buffer.from(typeof body?.data === 'string' ? body.data : '', 'base64')
    if (!isWebp(bytes) || bytes.length > MAX_BYTES) return send(res, 422, { message: 'Upload a WebP image of up to 1.5 MB.' })

    const id = createHash('sha256').update(bytes).digest('hex').slice(0, 32)
    await ensureSchema()
    await query('INSERT INTO images (id, bytes) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING', [id, bytes])
    return send(res, 200, { url: `/api/images?id=${id}` })
  } catch (error) {
    if (isMissingTable(error)) return send(res, 404, { message: 'Not found' })
    console.error('[images]', error?.code ?? error?.name ?? 'Error')
    return send(res, 500, { message: 'The photo could not be saved or loaded. Try again in a moment.' })
  }
}
