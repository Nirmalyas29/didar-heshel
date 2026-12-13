// Runs before `npm run build` (npm "prebuild" hook).
// Fails the build if a VITE_* variable looks like a secret, because anything
// prefixed VITE_ is inlined into the public browser bundle.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const SECRET_HINT = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL|API_?KEY|UPSTASH|REDIS|DATABASE|POSTGRES|PG_?URL)/i

const found = new Map() // name -> where

for (const name of Object.keys(process.env)) {
  if (name.startsWith('VITE_')) found.set(name, 'process environment')
}

for (const dir of [root, join(root, 'frontend')]) {
  if (!existsSync(dir)) continue
  for (const file of readdirSync(dir).filter((f) => f.startsWith('.env'))) {
    const text = readFileSync(join(dir, file), 'utf8')
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?(VITE_[A-Za-z0-9_]+)\s*=/)
      if (match) found.set(match[1], join(dir === root ? '' : 'frontend', file))
    }
  }
}

const offenders = [...found].filter(([name]) => SECRET_HINT.test(name))

if (offenders.length > 0) {
  console.error('\nBuild stopped: secret-looking variables use the VITE_ prefix (they would be public):')
  for (const [name, where] of offenders) console.error(`  - ${name}  (${where})`)
  console.error('\nRename them without VITE_ and read them only in api/ or server/ code.\n')
  process.exit(1)
}

console.log(`check-env: OK (${found.size} VITE_ variable${found.size === 1 ? '' : 's'} checked, none look secret)`)
