import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MENU } from '../frontend/src/content/menu.js'
import { ContentError, mergeContent, sanitizeSection } from '../frontend/src/lib/contentSchema.js'

const page = (n) => ({ image: `/api/images?id=${String(n).repeat(32)}` })

describe('full menu download content', () => {
  it('ships with an empty list and a default button label', () => {
    assert.deepEqual(MENU.fullMenu, { buttonLabel: 'Download full menu', pages: [] })
  })

  it('accepts ordered page images and keeps their order', () => {
    const saved = sanitizeSection('menu', { fullMenu: { buttonLabel: 'Get the menu', pages: [page(1), page(2), page(3)] } })
    assert.deepEqual(saved.fullMenu.pages.map((p) => p.image.slice(-1)), ['1', '2', '3'])
    const merged = mergeContent(MENU, saved)
    assert.equal(merged.fullMenu.buttonLabel, 'Get the menu')
    assert.equal(merged.fullMenu.pages.length, 3)
  })

  it('lets pages be removed again (a saved empty list wins over the default)', () => {
    assert.deepEqual(mergeContent(MENU, sanitizeSection('menu', { fullMenu: { pages: [] } })).fullMenu.pages, [])
  })

  it('rejects unsafe page links and more than 12 pages', () => {
    assert.throws(() => sanitizeSection('menu', { fullMenu: { pages: [{ image: 'javascript:alert(1)' }] } }), ContentError)
    assert.throws(() => sanitizeSection('menu', { fullMenu: { pages: Array.from({ length: 13 }, (_, i) => page(i % 9)) } }), ContentError)
  })

  it('no longer has the sample-menu banner setting', () => {
    assert.equal('isSample' in MENU.meta, false)
    assert.equal('isSample' in sanitizeSection('menu', { meta: { isSample: true, currencySymbol: '₹' } }).meta, false)
  })
})

describe('menu popup photos content', () => {
  it('ships with a Check menu button, an empty ordered photo list and no single header image', () => {
    assert.equal(MENU.hero.buttonLabel, 'Check menu')
    assert.deepEqual(MENU.hero.photos, [])
    assert.equal('image' in MENU.hero, false)
  })

  it('accepts ordered menu photos and ignores the old single header image', () => {
    const clean = sanitizeSection('menu', { hero: { buttonLabel: 'Open menu', alt: 'Menu pages', image: '/old.jpg', photos: [page(1), page(2)] } })
    assert.equal('image' in clean.hero, false)
    assert.equal(clean.hero.buttonLabel, 'Open menu')
    assert.deepEqual(clean.hero.photos.map((p) => p.image.slice(-1)), ['1', '2'])

    const merged = mergeContent(MENU, { hero: { alt: 'Saved description', image: '/old.jpg' } })
    assert.equal(merged.hero.alt, 'Saved description')
    assert.deepEqual(merged.hero.photos, [])
  })

  it('rejects unsafe menu photo links and more than 20 photos', () => {
    assert.throws(() => sanitizeSection('menu', { hero: { photos: [{ image: 'javascript:alert(1)' }] } }), ContentError)
    assert.throws(
      () => sanitizeSection('menu', { hero: { photos: Array.from({ length: 21 }, (_, i) => page(i % 9)) } }),
      ContentError,
    )
  })
})
