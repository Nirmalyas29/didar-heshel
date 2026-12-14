import { getOverrides } from '../server/lib/content.js'
import { send } from '../server/lib/http.js'

/**
 * GET /api/content — content saved from the admin panel, section by section.
 * The site merges this over the copy that ships with the build, so an empty
 * response (or a failure) simply means "use what was built in".
 */
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return send(res, 405, { message: 'Method not allowed' })
  }
  try {
    const overrides = await getOverrides()
    // Content changes rarely, but must never be served stale to the person who just saved it.
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=300')
    return res.status(200).json({ overrides })
  } catch (error) {
    console.error('[content] read failed:', error?.code ?? error?.name ?? 'Error')
    return send(res, 200, { overrides: {} })
  }
}
