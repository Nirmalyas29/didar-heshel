import { getRedis, redisConfigStatus } from '../server/lib/redis.js'

const SERVICE = 'didar-heshel-api'
const PING_TIMEOUT_MS = 4000

// Names only (never values) of the Redis variables this deployment can see.
// Temporary diagnostic for the "not-configured" response.
const REDIS_ENV_CANDIDATES = [
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'UPSTASH_REDIS_URL',
  'UPSTASH_REDIS_TOKEN',
  'KV_REST_API_URL',
  'KV_REST_API_TOKEN',
  'KV_URL',
  'REDIS_URL',
  'REDIS_TOKEN',
  'STORAGE_URL',
  'STORAGE_TOKEN',
]

// Shape of REDIS_URL only — never the URL or its password.
function redisUrlHint() {
  const raw = (process.env.REDIS_URL || '').trim()
  if (!raw) return null
  try {
    const parsed = new URL(raw)
    const labels = parsed.hostname.split('.')
    return {
      scheme: parsed.protocol.replace(':', ''),
      hostSuffix: labels.slice(-2).join('.'),
      upstashHost: /\.upstash\.io$/i.test(parsed.hostname),
      hasPassword: Boolean(parsed.password),
      passwordLength: (parsed.password || '').length,
    }
  } catch {
    return { scheme: 'unparseable' }
  }
}

function withTimeout(promise, ms) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Redis ping timed out')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

/**
 * GET /api/health
 * 200 when the API is up and Upstash Redis answers PING, otherwise 503.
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
      redisEnvNames: REDIS_ENV_CANDIDATES.filter((name) => Boolean(process.env[name])),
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

    return res.status(200).json({ ok: true, ...base, redis: 'connected', latencyMs: Date.now() - started })
  } catch (error) {
    // Log the error class only; the message could echo request details.
    console.error('[health] Redis check failed:', error?.name ?? 'Error')
    return res.status(503).json({
      ok: false,
      ...base,
      redis: 'connection-failed',
      redisEnvNames: REDIS_ENV_CANDIDATES.filter((name) => Boolean(process.env[name])),
      redisUrlHint: redisUrlHint(),
      message: 'Could not reach Upstash Redis. Check the credentials and that the database is active.',
    })
  }
}
