import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { afterEach, beforeEach, describe, it, mock } from 'node:test'
import adminContent from '../api/admin-content.js'
import images from '../api/images.js'
import { sessionCookie } from '../server/lib/adminAuth.js'
import { invalidateContent } from '../server/lib/content.js'
import { call, setupEnv } from './helpers/api.js'
import { startFakeDb } from './helpers/fakeDb.js'

let env
let db
beforeEach(async () => {
  mock.method(console, 'error', () => {})
  env = await setupEnv()
  db = startFakeDb()
  invalidateContent()
})
afterEach(async () => {
  mock.restoreAll()
  await env.cleanup()
})

const cookie = () => ({ cookie: sessionCookie().split(';')[0] })

/** The smallest buffer that is a well-formed WebP container (what the browser converter produces, in miniature). */
function webp(extra = 0) {
  const body = Buffer.alloc(40 + extra, 7)
  const head = Buffer.alloc(12)
  head.write('RIFF', 0, 'latin1')
  head.writeUInt32LE(body.length + 4, 4)
  head.write('WEBP', 8, 'latin1')
  return Buffer.concat([head, body])
}
const upload = (bytes, headers = cookie()) => call(images, { method: 'POST', headers, body: { data: bytes.toString('base64') } })
const idOf = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 32)

describe('photo upload API', () => {
  it('refuses upload and delete without an admin session, and stores nothing', async () => {
    const bytes = webp()
    assert.equal((await upload(bytes, {})).statusCode, 401)
    assert.equal((await call(images, { method: 'DELETE', url: `/api/images?id=${idOf(bytes)}` })).statusCode, 401)
    assert.equal((await upload(bytes, { cookie: 'dh_admin=1.forged' })).statusCode, 401)
    assert.equal(db.images.length, 0)
  })

  it('stores a WebP, answers a short URL, and serves it publicly with caching headers', async () => {
    const bytes = webp()
    const saved = await upload(bytes)
    assert.equal(saved.statusCode, 200)
    assert.equal(saved.body.url, `/api/images?id=${idOf(bytes)}`)

    const got = await call(images, { url: saved.body.url }) // no cookie: the public website must be able to read it
    assert.equal(got.statusCode, 200)
    assert.equal(got.headers['content-type'], 'image/webp')
    assert.match(got.headers['cache-control'], /immutable/)
    assert.equal(got.headers['x-content-type-options'], 'nosniff')
    assert.deepEqual(Buffer.from(got.body), bytes)
  })

  it('answers 404 for unknown or malformed ids', async () => {
    assert.equal((await call(images, { url: `/api/images?id=${'0'.repeat(32)}` })).statusCode, 404)
    assert.equal((await call(images, { url: '/api/images?id=../../etc/passwd' })).statusCode, 404)
  })

  it('rejects files that only look like images', async () => {
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(100)])
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(100)])
    const lying = Buffer.from(`<svg onload="alert(1)"></svg>`.padEnd(80, ' '))
    const truncated = webp().subarray(0, 25) // RIFF length claims more than arrived
    for (const bytes of [jpeg, png, lying, truncated, Buffer.alloc(0)]) assert.equal((await upload(bytes)).statusCode, 422)
    assert.equal((await call(images, { method: 'POST', headers: cookie(), body: { data: 42 } })).statusCode, 422)
    assert.equal(db.images.length, 0)
  })

  it('rejects a stored image over 1.5 MB', async () => {
    assert.equal((await upload(webp(1_600_000))).statusCode, 422)
    assert.equal((await upload(webp(1_000_000))).statusCode, 200)
  })

  it('stores identical bytes once', async () => {
    const bytes = webp()
    await upload(bytes)
    await upload(bytes)
    assert.equal(db.images.length, 1)
  })

  it('deletes an unused photo, but keeps one that saved content still shows', async () => {
    const first = (await upload(webp(1))).body.url
    const second = (await upload(webp(2))).body.url

    // Save the second photo as a dish photo: it is now in use.
    const saveRes = await call(adminContent, { method: 'PUT', headers: cookie(), body: { key: 'menu', value: { dishes: [{ id: 'thali', image: second }] } } })
    assert.equal(saveRes.statusCode, 200)

    const remove = (url) => call(images, { method: 'DELETE', headers: cookie(), url })
    assert.deepEqual((await remove(first)).body, { deleted: true })
    assert.deepEqual((await remove(second)).body, { deleted: false })
    assert.equal(db.images.length, 1)

    // Replace the dish photo, then the old one can go.
    const third = (await upload(webp(3))).body.url
    await call(adminContent, { method: 'PUT', headers: cookie(), body: { key: 'menu', value: { dishes: [{ id: 'thali', image: third }] } } })
    assert.deepEqual((await remove(second)).body, { deleted: true })
    assert.equal((await call(images, { url: third })).statusCode, 200)
    assert.equal((await call(images, { url: second })).statusCode, 404)
  })

  it('rejects a delete with a bad id and methods it does not offer', async () => {
    assert.equal((await call(images, { method: 'DELETE', headers: cookie(), url: '/api/images?id=nope' })).statusCode, 422)
    assert.equal((await call(images, { method: 'PUT', headers: cookie() })).statusCode, 405)
  })

  it('saved content accepts an uploaded photo URL in a menu dish and in the Our story page', async () => {
    const url = (await upload(webp())).body.url
    const menu = await call(adminContent, { method: 'PUT', headers: cookie(), body: { key: 'menu', value: { dishes: [{ id: 'a', image: url }] } } })
    assert.equal(menu.body.value.dishes[0].image, url)
    const story = await call(adminContent, { method: 'PUT', headers: cookie(), body: { key: 'story', value: { hero: { portrait: { src: url } } } } })
    assert.equal(story.body.value.hero.portrait.src, url)
  })
})
