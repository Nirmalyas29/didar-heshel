export function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store')
  return res.status(status).json(body)
}

/** Parsed JSON object body, or null. Works on Vercel (req.body) and the local dev server (stream). */
export async function readJson(req, limit = 20_000) {
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) return null
  try {
    let body = req.body
    if (body === undefined) {
      // Join the bytes before decoding, so a Bengali character split between two chunks survives.
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > limit) return null
        chunks.push(Buffer.from(chunk))
      }
      body = Buffer.concat(chunks).toString('utf8')
    }
    if (typeof body === 'string') body = body.length > limit ? null : JSON.parse(body)
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null
  } catch {
    return null
  }
}
