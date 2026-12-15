import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, it, mock } from 'node:test'
import adminContent from '../api/admin-content.js'
import session from '../api/admin-session.js'
import content from '../api/content.js'
import reset from '../api/admin-reset.js'
import orders from '../api/orders.js'
import { sessionCookie } from '../server/lib/adminAuth.js'
import { mergeContent, sanitizeSection, ContentError, SECTIONS } from '../frontend/src/lib/contentSchema.js'
import { MENU } from '../frontend/src/content/menu.js'
import { HOME } from '../frontend/src/content/home.js'
import { STORY } from '../frontend/src/content/story.js'
import { CONTACT } from '../frontend/src/content/contact.js'
import { FEEDBACK } from '../frontend/src/content/feedback.js'
import { call, orderBody, setupEnv } from './helpers/api.js'
import { startFakeDb } from './helpers/fakeDb.js'

let env
let db
beforeEach(async () => {
  mock.method(console, 'error', () => {})
  env = await setupEnv()
  db = startFakeDb()
})
afterEach(async () => {
  mock.restoreAll()
  await env.cleanup()
})

const cookie = () => sessionCookie().split(';')[0]
const signedIn = (options = {}) => call(adminContent, { ...options, headers: { cookie: cookie(), ...options.headers } })
const save = (key, value) => signedIn({ method: 'PUT', body: { key, value } })

const DEFAULTS = { home: HOME, menu: MENU, story: STORY, contact: CONTACT, feedback: FEEDBACK }

/** Paths the admin offers that the built-in content does not have; an empty list means the form is complete. */
function missingFields(fields, value, path) {
  const missing = []
  for (const [key, node] of Object.entries(fields)) {
    const here = path ? `${path}.${key}` : key
    if (!(key in value)) {
      missing.push(here)
      continue
    }
    if (node.type === 'group') missing.push(...missingFields(node.of, value[key] ?? {}, here))
    if (node.type === 'objects') {
      for (const item of value[key] ?? []) missing.push(...missingFields(node.of, item, here))
    }
  }
  return missing
}

describe('content validation', () => {
  it('keeps known fields and drops everything else', () => {
    const clean = sanitizeSection('site', { contact: { phone: '+91 98300 00000', injection: 'x' }, nope: 1 })
    assert.deepEqual(clean, { contact: { phone: '+91 98300 00000' } })
  })

  it('rejects bad ids, unknown options and over-long text', () => {
    assert.throws(() => sanitizeSection('menu', { categories: [{ id: 'Bad Id', name: 'x', motif: 'bowl', tone: 'clay' }] }), ContentError)
    assert.throws(() => sanitizeSection('menu', { categories: [{ id: 'ok', name: 'x', motif: 'teapot', tone: 'clay' }] }), /must be one of/)
    assert.throws(() => sanitizeSection('home', { hero: { title: 'x'.repeat(200) } }), /too long/)
  })

  it('rejects a link that is not a path or https', () => {
    assert.throws(() => sanitizeSection('home', { hero: { image: 'javascript:alert(1)' } }), /must start with/)
    assert.deepEqual(sanitizeSection('home', { hero: { image: '/images/a.jpg' } }), { hero: { image: '/images/a.jpg' } })
  })

  it('accepts a price or an unannounced one, and nothing else', () => {
    assert.deepEqual(sanitizeSection('menu', { dishes: [{ id: 'x', price: '120.5' }] }), { dishes: [{ id: 'x', price: 120.5 }] })
    assert.deepEqual(sanitizeSection('menu', { dishes: [{ id: 'x', price: null }] }), { dishes: [{ id: 'x', price: null }] })
    assert.throws(() => sanitizeSection('menu', { dishes: [{ id: 'x', price: -1 }] }), /must be a number/)
  })

  it('every field the admin can edit exists in the shipped content', () => {
    for (const section of SECTIONS) {
      const base = DEFAULTS[section.key]
      if (!base) continue // 'site' lives in config/site.js, which the server must not import
      assert.deepEqual(missingFields(section.fields, base, ''), [], section.key)
    }
  })

  it('merges saved dishes by id, so editing one keeps the rest of its fields', () => {
    const merged = mergeContent(MENU, { dishes: [{ id: 'sample-thali', price: 250 }], categories: [{ id: 'rice', name: 'Rice' }] })
    const thali = merged.dishes.find((d) => d.id === 'sample-thali')
    assert.equal(thali.price, 250)
    assert.equal(thali.nameEn, 'Bengali Thali')
    assert.equal(merged.dishes.length, 1)
    assert.equal(merged.categories[0].name, 'Rice')
    assert.equal(merged.categories[0].nameBn, 'ভাত ও থালি')
  })

  it('accepts a price for home page dish cards and keeps saved cards without one unpriced', () => {
    const clean = sanitizeSection('home', { highlights: { items: [{ title: 'Dish', price: '180' }] } })
    assert.equal(clean.highlights.items[0].price, 180)
    assert.throws(() => sanitizeSection('home', { highlights: { items: [{ title: 'Dish', price: -5 }] } }), ContentError)
    const merged = mergeContent(HOME, { highlights: { items: [{ title: 'Saved dish', text: 'Old saved card' }] } })
    assert.equal(merged.highlights.items[0].title, 'Saved dish')
    assert.equal(merged.highlights.items[0].price, null)
  })
})

describe('GET /api/content', () => {
  it('returns saved sections to anyone, and nothing when none are saved', async () => {
    assert.deepEqual((await call(content)).body.overrides, {})
    db.content.push({ key: 'site', value: { contact: { phone: '+91 98300 00000' } } })
    assert.deepEqual((await call(content)).body.overrides, { site: { contact: { phone: '+91 98300 00000' } } })
  })

  it('updates the English brand spelling in saved content without rewriting the database', async () => {
    db.content.push({
      key: 'site',
      value: { name: { en: 'Didar Heshel' }, description: 'DIDAR HESHEL and didar-heshel-kitchen' },
    })
    const res = await call(content)
    assert.equal(res.body.overrides.site.name.en, 'Didar Hensel')
    assert.equal(res.body.overrides.site.description, 'DIDAR HENSEL and didar-hensel-kitchen')
    assert.equal(db.content[0].value.name.en, 'Didar Heshel')
  })
})

describe('admin content editing', () => {
  it('requires a session', async () => {
    assert.equal((await call(adminContent)).statusCode, 401)
    assert.equal((await call(adminContent, { method: 'PUT', body: { key: 'home', value: {} } })).statusCode, 401)
    assert.equal((await call(adminContent, { method: 'DELETE', url: '/api/admin-content?key=home' })).statusCode, 401)
  })

  it('saves a section and serves it to the site', async () => {
    const res = await save('site', { contact: { phone: '+91 98300 00000' } })
    assert.equal(res.statusCode, 200)
    assert.deepEqual(res.body.value, { contact: { phone: '+91 98300 00000' } })
    assert.deepEqual((await call(content)).body.overrides.site.contact.phone, '+91 98300 00000')
  })

  it('saves the English brand spelling as Didar Hensel', async () => {
    const res = await save('site', { name: { en: 'Didar Heshel' } })
    assert.equal(res.statusCode, 200)
    assert.equal(res.body.value.name.en, 'Didar Hensel')
  })

  it('answers 422 with the field that is wrong', async () => {
    const res = await save('menu', { categories: [{ id: 'Bad Id' }] })
    assert.equal(res.statusCode, 422)
    assert.match(res.body.message, /lowercase letters, numbers and dashes/)
  })

  it('refuses an unknown section', async () => {
    assert.equal((await save('pricing', {})).statusCode, 404)
    assert.equal((await signedIn({ method: 'DELETE', url: '/api/admin-content?key=pricing' })).statusCode, 404)
  })

  it('drops a saved section on request', async () => {
    await save('home', { hero: { title: 'Sunday lunch' } })
    assert.deepEqual((await call(content)).body.overrides.home.hero.title, 'Sunday lunch')
    assert.equal((await signedIn({ method: 'DELETE', url: '/api/admin-content?key=home' })).statusCode, 200)
    assert.deepEqual((await call(content)).body.overrides, {})
  })
})

describe('prices edited in the admin panel are the prices charged', () => {
  it('prices an order from the saved menu, not the built-in one', async () => {
    // sample-thali has no price in the built-in menu.
    const builtIn = await call(orders, { method: 'POST', body: orderBody() })
    assert.equal(builtIn.statusCode, 201)
    assert.equal(builtIn.body.order.total, null)

    await save('menu', { dishes: [{ id: 'sample-thali', price: 250 }] })
    const priced = await call(orders, { method: 'POST', body: orderBody({ requestId: '8c1d2e3f-4a5b-4c6d-8e9f-0a1b2c3d4e5f' }) })
    assert.equal(priced.statusCode, 201)
    assert.equal(priced.body.order.items[0].price, 250)
    assert.equal(priced.body.order.total, 500)
  })
})

describe('forgot password', () => {
  const resetWith = (body) => call(reset, { method: 'POST', body })
  const login = (password) => call(session, { method: 'POST', body: { id: 'test-admin', password } })

  it('sets a new password with the recovery code, then signs in with it', async () => {
    assert.equal((await login('test-only-password')).statusCode, 200)
    const res = await resetWith({ recoveryCode: 'test-only-recovery-code-0123456789', newPassword: 'brand-new' })
    assert.equal(res.statusCode, 200)
    assert.equal((await login('test-only-password')).statusCode, 401)
    assert.equal((await login('brand-new')).statusCode, 200)
  })

  it('refuses a wrong or missing recovery code', async () => {
    assert.equal((await resetWith({ recoveryCode: 'nope', newPassword: 'x' })).statusCode, 401)
    assert.equal((await resetWith({ newPassword: 'x' })).statusCode, 401)
    assert.equal((await resetWith({ recoveryCode: 'test-only-recovery-code-0123456789', newPassword: '' })).statusCode, 422)
  })

  it('says how to set it up when the code is missing', async () => {
    delete process.env.ADMIN_RECOVERY_CODE
    const res = await resetWith({ recoveryCode: 'anything', newPassword: 'x' })
    assert.equal(res.statusCode, 503)
    assert.match(res.body.message, /ADMIN_RECOVERY_CODE/)
    process.env.ADMIN_RECOVERY_CODE = 'test-only-recovery-code-0123456789'
  })
})
