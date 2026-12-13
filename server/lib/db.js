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

// Temporary: every variable name that could hold a database URL, so the 503
// response can reveal a database added under an unexpected name. Values are
// never returned.
const ALL_CANDIDATES = [
  ...URL_NAMES,
  'POSTGRES_URL_NON_POOLING',
  'POSTGRES_HOST',
  'POSTGRES_DATABASE',
  'PG_URL',
  'PGHOST',
  'PGDATABASE',
  'NEON_DATABASE_URL',
  'SUPABASE_DB_URL',
  'SUPABASE_URL',
  'DB_URL',
  'PRISMA_DATABASE_URL',
  'STORAGE_POSTGRES_URL',
  'STORAGE_URL',
]
export const dbEnvCandidates = () => ALL_CANDIDATES.filter((name) => Boolean(process.env[name]?.trim()))

export const dbConfigured = () => Boolean(dbUrl())

/** Small pool reused across warm invocations. Use your provider's pooled connection string on Vercel. */
function getPool() {
  if (!pool) {
    pool = new pg.Pool({ connectionString: dbUrl(), max: 3, connectionTimeoutMillis: 4000, query_timeout: 6000 })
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
