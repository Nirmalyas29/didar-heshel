import { isAdmin } from '../server/lib/adminAuth.js'
import { getOverrides, resetSection, saveSection } from '../server/lib/content.js'
import { ContentError, sectionByKey } from '../frontend/src/lib/contentSchema.js'
import { readJson, send } from '../server/lib/http.js'

/**
 * GET    — the saved sections, read fresh (no cache) for the editing screens.
 * PUT    — { key, value } save one section.
 * DELETE — ?key= drop the saved version, restoring the copy built into the site.
 */
export default async function handler(req, res) {
  if (!isAdmin(req)) return send(res, 401, { message: 'Please sign in.' })

  try {
    if (req.method === 'GET') return send(res, 200, { overrides: await getOverrides({ fresh: true }) })

    if (req.method === 'PUT') {
      const body = await readJson(req, 200_000)
      const key = typeof body?.key === 'string' ? body.key.trim() : ''
      if (!sectionByKey(key)) return send(res, 404, { message: 'Unknown section.' })
      const value = await saveSection(key, body.value)
      return send(res, 200, { ok: true, key, value })
    }

    if (req.method === 'DELETE') {
      const key = new URL(req.url, 'http://localhost').searchParams.get('key') ?? ''
      if (!sectionByKey(key)) return send(res, 404, { message: 'Unknown section.' })
      await resetSection(key)
      return send(res, 200, { ok: true, key })
    }

    res.setHeader('Allow', 'GET, PUT, DELETE')
    return send(res, 405, { message: 'Method not allowed' })
  } catch (error) {
    if (error instanceof ContentError) return send(res, 422, { message: error.message })
    console.error('[admin-content]', error?.code ?? error?.name ?? 'Error')
    return send(res, 500, { message: 'The content could not be saved. Try again in a moment.' })
  }
}
