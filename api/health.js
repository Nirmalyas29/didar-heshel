import { getRedis, redisConfigStatus } from '../server/lib/redis.js'
import { dbConfigured, dbEndpoint, dbEnvCandidates, query } from '../server/lib/db.js'

// Temporary: a database readiness report for setting up PostgreSQL.
// Names and error codes only, never credentials or connection strings.
async function dbReport() {
  const report = { configured: dbConfigured(), env: dbEnvCandidates(), endpoint: dbEndpoint() }
  if (!report.configured) return report
  try {
    await query('SELECT 1')
    report.ping = 'ok'
    const table = await query(`SELECT to_regclass('public.orders') IS NOT NULL AS present`)
    report.ordersTable = table.rows[0]?.present === true
  } catch (error) {
    report.ping = 'failed'
    report.code = error?.code ?? error?.name ?? 'Error'
    report.detail = String(error?.message ?? '').slice(0, 180)
  }
  return report
}

const SERVICE = 'didar-heshel-api'
const PING_TIMEOUT_MS = 4000

function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Redis ping timed out')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

/**
 * GET /api/health
 * 200 when the API is up and Redis answers PING, otherwise 503.
 * Never returns credentials or raw error details.
 */
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).json({ ok: false, message: 'Method not allowed' })
  }

  const base = { service: SERVICE, timestamp: new Date().toISOString() }

  const configStatus = redisConfigStatus()
  if (configStatus !== 'ok') {
    return res.status(503).json({
      ok: false,
      ...base,
      redis: configStatus,
      message:
        configStatus === 'invalid-config'
          ? 'UPSTASH_REDIS_REST_URL must be the https:// REST URL from the Upstash console.'
          : 'Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN, or a REDIS_URL, in the Vercel project environment variables.',
    })
  }

  const started = Date.now()
  try {
    const pong = await withTimeout(getRedis().ping(), PING_TIMEOUT_MS)
    if (pong !== 'PONG') throw new Error('Unexpected PING response')

    return res.status(200).json({ ok: true, ...base, redis: 'connected', latencyMs: Date.now() - started, db: await dbReport() })
  } catch (error) {
    // Log the error class only; the message could echo request details.
    console.error('[health] Redis check failed:', error?.name ?? 'Error')
    return res.status(503).json({
      ok: false,
      ...base,
      redis: 'connection-failed',
      message: 'Could not reach Redis. Check the credentials and that the database is active.',
    })
  }
}
