import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const src = join(root, 'frontend/src')

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]))
const sources = walk(src).filter((f) => /\.(js|jsx)$/.test(f))

function resolveImport(from, spec) {
  if (!spec.startsWith('.') && !spec.startsWith('@/')) return null // npm package
  const base = spec.startsWith('@/') ? join(src, spec.slice(2)) : resolve(dirname(from), spec)
  return [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js')].find((p) => existsSync(p) && statSync(p).isFile()) ?? base
}

describe('credentials stay out of frontend code', () => {
  it('imports nothing from server/ or api/, and no server-only packages', () => {
    for (const file of sources) {
      const code = readFileSync(file, 'utf8')
      for (const [, spec] of code.matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*)['"]([^'"\n]+)['"]/g)) {
        assert.doesNotMatch(spec, /^(pg|@upstash\/|node:)/, `${relative(root, file)} imports ${spec}`)
        const target = resolveImport(file, spec)
        if (target) assert.ok(!relative(src, target).startsWith('..'), `${relative(root, file)} imports ${spec}`)
      }
    }
  })

  it('reads no server environment variables', () => {
    for (const file of sources) {
      const code = readFileSync(file, 'utf8')
      assert.doesNotMatch(code, /process\.env|DATABASE_URL|UPSTASH_|ADMIN_PASSWORD['"]?\s*[\]=)]|SESSION_SECRET['"]?\s*[\]=)]/, relative(root, file))
      for (const [, name] of code.matchAll(/import\.meta\.env\.(\w+)/g)) assert.match(name, /^(VITE_API_BASE_URL|VITE_SITE_URL|DEV|PROD)$/)
    }
  })

  it('stops the build when a secret is given a VITE_ name', () => {
    const run = (extra) => spawnSync(process.execPath, [join(root, 'scripts/check-env.mjs')], { env: { PATH: process.env.PATH, ...extra }, encoding: 'utf8' })
    for (const name of ['VITE_ADMIN_PASSWORD', 'VITE_ADMIN_SESSION_SECRET', 'VITE_DATABASE_URL', 'VITE_UPSTASH_REDIS_REST_TOKEN']) {
      const result = run({ [name]: 'do-not-print-me' })
      assert.equal(result.status, 1, name)
      assert.doesNotMatch(result.stdout + result.stderr, /do-not-print-me/)
    }
  })
})
