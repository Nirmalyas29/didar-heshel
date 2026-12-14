import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { migrate } from '../scripts/migrate.mjs'

const dir = new URL('../db/migrations/', import.meta.url)

function fakeClient({ failOn } = {}) {
  const log = []
  const applied = new Set()
  return {
    log,
    applied,
    async query(sql, params) {
      log.push(sql)
      if (failOn?.test(sql)) throw new Error('boom')
      if (sql.startsWith('SELECT name')) return { rows: [...applied].map((name) => ({ name })) }
      if (sql.startsWith('INSERT INTO schema_migrations')) applied.add(params[0])
      return { rows: [] }
    },
  }
}

describe('migrations', () => {
  it('applies each file once, under a lock, in a transaction', async () => {
    const client = fakeClient()
    const files = readdirSync(dir).filter((file) => file.endsWith('.sql')).sort()
    assert.deepEqual(await migrate(client), files)
    assert.equal(client.log[0], 'BEGIN')
    assert.match(client.log[1], /pg_advisory_xact_lock/)
    assert.equal(client.log.at(-1), 'COMMIT')
    assert.deepEqual(await migrate(client), [])
  })

  it('rolls back when a migration fails', async () => {
    const client = fakeClient({ failOn: /CREATE TABLE IF NOT EXISTS orders/ })
    await assert.rejects(migrate(client), /boom/)
    assert.equal(client.log.at(-1), 'ROLLBACK')
    assert.equal(client.applied.size, 0)
  })

  it('only creates what is missing, so the SQL can also be run by hand twice', () => {
    for (const file of readdirSync(dir)) {
      const sql = readFileSync(new URL(file, dir), 'utf8').replace(/--.*$/gm, '')
      assert.doesNotMatch(sql, /CREATE (TABLE|INDEX) (?!IF NOT EXISTS)/i, file)
      assert.doesNotMatch(sql, /\b(DROP|TRUNCATE|DELETE)\b/i, file)
    }
  })
})
