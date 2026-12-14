import { createHash } from 'node:crypto'
import { isAdmin } from '../server/lib/adminAuth.js'
import { query } from '../server/lib/db.js'
import { readJson, send } from '../server/lib/http.js'
import { ensureSchema, isMissingTable } from '../server/lib/schema.js'

// The browser aims for 150 KB; this leaves headroom and stops anything that skipped the conversion.
const MAX_BYTES = 300 * 1024

const isWebp = (bytes) => bytes.length > 12 && bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP'

/**
 * GET  ?id= — one uploaded photo (public). The id is a hash of the bytes, so it can be cached for good.
 * POST      — { data: base64 WebP } from a signed-in admin; answers { url }.
 */
export default async function handler(req, res) {
  try {
    if (req.method === 'GET' || req.method === 'HEAD') {
      const id = new URL(req.url, 'http://localhost').searchParams.get('id') ?? ''
      if (!/^[a-f0-9]{32}$/.test(id)) return send(res, 404, { message: 'Not found' })
      const { rows } = await query('SELECT bytes FROM images WHERE id = $1', [id])
      if (!rows.length) return send(res, 404, { message: 'Not found' })
      res.setHeader('Content-Type', 'image/webp')
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
      return res.status(200).end(rows[0].bytes)
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, HEAD, POST')
      return send(res, 405, { message: 'Method not allowed' })
    }
    if (!isAdmin(req)) return send(res, 401, { message: 'Please sign in.' })

    const body = await readJson(req, 500_000)
    const bytes = Buffer.from(typeof body?.data === 'string' ? body.data : '', 'base64')
    if (!isWebp(bytes) || bytes.length > MAX_BYTES) return send(res, 422, { message: 'Upload a WebP image of up to 300 KB.' })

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
