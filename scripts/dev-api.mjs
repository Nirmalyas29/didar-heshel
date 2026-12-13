// Local stand-in for Vercel Serverless Functions: serves every api/<name>.js
// at /api/<name> using the same (req, res) handler signature.
//
//   npm run dev:api      # reads ./.env, listens on http://localhost:3000
//   npm run dev          # Vite on :5173 proxies /api/* to :3000
//
// `vercel dev` also works if you have the Vercel CLI; this just needs nothing extra.
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PORT = Number(process.env.API_PORT || 3000)
const apiDir = fileURLToPath(new URL('../api/', import.meta.url))

function decorate(res) {
  res.status = (code) => {
    res.statusCode = code
    return res
  }
  res.json = (body) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(body))
    return res
  }
  return res
}

createServer(async (req, res) => {
  decorate(res)
  const { pathname } = new URL(req.url, 'http://localhost')
  const match = pathname.match(/^\/api\/([A-Za-z0-9_-]+)\/?$/)
  const file = match && `${apiDir}${match[1]}.js`

  if (!file || !existsSync(file)) {
    return res.status(404).json({ ok: false, message: 'Not found' })
  }

  try {
    const mod = await import(`${pathToFileURL(file).href}?t=${Date.now()}`) // fresh code on each request
    await mod.default(req, res)
  } catch (error) {
    console.error('[dev-api] handler crashed:', error)
    if (!res.headersSent) res.status(500).json({ ok: false, message: 'Internal server error' })
  }
}).listen(PORT, () => console.log(`API dev server: http://localhost:${PORT}/api/health`))
