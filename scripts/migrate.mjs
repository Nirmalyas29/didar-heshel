// npm run db:migrate — applies each db/migrations/*.sql once, in name order. Safe to run again.
import { readdir, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import pg from 'pg'
import { sslConfig, withoutSslMode } from '../server/lib/db.js'

const MIGRATIONS = new URL('../db/migrations/', import.meta.url)

/** Applies pending migrations in one transaction and returns their names. */
export async function migrate(client, { dir = MIGRATIONS } = {}) {
  await client.query('BEGIN')
  try {
    // Makes a second, simultaneous run wait for this one to finish.
    await client.query('SELECT pg_advisory_xact_lock(724001)')
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())')
    const done = new Set((await client.query('SELECT name FROM schema_migrations')).rows.map((r) => r.name))
    const applied = []
    for (const name of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
      if (done.has(name)) continue
      await client.query(await readFile(new URL(name, dir), 'utf8'))
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])
      applied.push(name)
    }
    await client.query('COMMIT')
    return applied
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  }
}

async function main() {
  // A direct connection is best for DDL; fall back to the pooled one.
  const names = ['DATABASE_URL', 'POSTGRES_URL_NON_POOLING', 'POSTGRES_URL', 'POSTGRES_PRISMA_URL']
  const name = names.find((n) => process.env[n]?.trim())
  const connectionString = name ? process.env[name].trim() : ''
  if (!connectionString) {
    console.error(`None of ${names.join(', ')} is set. Add one to .env or the environment.`)
    process.exitCode = 1
    return
  }
  let client
  try {
    client = new pg.Client({
      connectionString: withoutSslMode(connectionString),
      ssl: sslConfig(connectionString),
      connectionTimeoutMillis: 10_000,
    })
    await client.connect()
    console.log(`Connected with ${name}.`)
    for (const applied of await migrate(client)) console.log('applied', applied)
    console.log('Database is up to date.')
  } catch (error) {
    console.error('Migration failed:', error.message)
    process.exitCode = 1
  } finally {
    await client?.end().catch(() => {})
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
