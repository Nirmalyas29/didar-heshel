import pg from 'pg'

let pool

/*
 * The pooled connection string, under any of the names Postgres integrations
 * use on Vercel (Vercel Postgres → POSTGRES_URL, Neon → DATABASE_URL,
 * Prisma → POSTGRES_PRISMA_URL). Direct/non-pooling URLs are ignored on
 * purpose: serverless functions must not open direct connections.
 */
const URL_NAMES = ['DATABASE_URL', 'POSTGRES_URL', 'POSTGRES_PRISMA_URL']

export function dbUrl() {
  for (const name of URL_NAMES) {
    const value = process.env[name]?.trim()
    if (value) return value
  }
  return ''
}

/** Names (never values) of the database variables this deployment can see. */
export const dbEnvNames = () => URL_NAMES.filter((name) => Boolean(process.env[name]?.trim()))

// Temporary: names (never values) of every environment variable that could
// belong to a database integration, so the 503 response reveals what the
// deployment can actually see.
const DB_NAME_PATTERN = /^(POSTGRES|DATABASE|SUPABASE|NEON|PG|DB_|REDIS|KV_|STORAGE)/i
export const dbEnvCandidates = () =>
  Object.keys(process.env)
    .filter((name) => DB_NAME_PATTERN.test(name) && !/^(VERCEL|AWS|NODE|npm_)/.test(name))
    .sort()

export const dbConfigured = () => Boolean(dbUrl())

const LOCAL_HOST = /(^|@)(localhost|127\.0\.0\.1|\[?::1\]?)(:|\/|$)/i

/**
 * Drops any sslmode from the URL: SSL is configured explicitly below, and
 * pg lets a sslmode in the connection string override that option.
 */
export const withoutSslMode = (url) => url.replace(/([?&])sslmode=[^&]*&?/gi, '$1').replace(/[?&]$/, '')

/**
 * Managed Postgres (Supabase, Neon) presents a CA that Node's trust store does
 * not know, which makes pg fail with SELF_SIGNED_CERT_IN_CHAIN. The connection
 * is still TLS-encrypted; it just is not pinned to a CA bundle. Local Postgres
 * speaks plain TCP.
 */
export const sslConfig = (url) => (LOCAL_HOST.test(url) ? false : { rejectUnauthorized: false })

/** Temporary: host and port only, never credentials, so setup can be verified. */
export function dbEndpoint() {
  const url = dbUrl()
  if (!url) return null
  try {
    const parsed = new URL(url)
    return {
      host: parsed.hostname,
      port: parsed.port || '5432',
      sslmode: parsed.searchParams.get('sslmode') ?? 'none',
      pooler: /pooler/.test(parsed.hostname),
    }
  } catch {
    return { invalid: true }
  }
}

/** Small pool reused across warm invocations. Use your provider's pooled connection string on Vercel. */
function getPool() {
  if (!pool) {
    const url = dbUrl()
    pool = new pg.Pool({
      connectionString: withoutSslMode(url),
      ssl: sslConfig(url),
      max: 3,
      connectionTimeoutMillis: 4000,
      query_timeout: 6000,
    })
    pool.on('error', (e) => console.error('[db] idle client error:', e.code ?? e.name))
  }
  return pool
}

export const query = (text, params) => getPool().query(text, params)

export async function transaction(work) {
  const client = await getPool().connect()
  let broken
  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    // If even ROLLBACK fails (e.g. a timed-out query), discard the connection instead of reusing it.
    await client.query('ROLLBACK').catch((failure) => { broken = failure })
    throw error
  } finally {
    client.release(broken)
  }
}

/** For scripts and tests; serverless functions keep the pool between invocations. */
export async function closePool() {
  await pool?.end()
  pool = undefined
}
