import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MENU } from '../frontend/src/content/menu.js'
import { cartLines, summarize } from '../frontend/src/lib/cart.js'
import { homeDishId, homeDishes, orderableMenu } from '../frontend/src/lib/homeMenu.js'
import { priceItems } from '../frontend/src/lib/order.js'

const home = {
  highlights: { items: [{ title: 'Highlight dish', text: 'One', image: '/highlight.jpg', price: 180 }] },
  weekend: {
    items: [
      { title: 'Weekend dish', text: 'Two', image: '/weekend.jpg', price: 320 },
      { title: 'Unpriced dish', text: 'Three', price: null },
    ],
  },
}

describe('home page ordering', () => {
  it('gives home cards stable ids and prices them from the saved home content', () => {
    const dishes = homeDishes(home)
    assert.deepEqual(dishes.map((d) => d.id), ['home:highlight:1', 'home:weekend:1', 'home:weekend:2'])
    assert.equal(dishes[0].price, 180)
    assert.equal(dishes[0].nameEn, 'Highlight dish')
    assert.equal(dishes[1].price, 320)
    assert.equal(dishes[1].image, '/weekend.jpg')
    assert.equal(dishes[2].price, null)

    const menu = orderableMenu(MENU, home)
    const priced = priceItems([{ id: homeDishId('highlight', 0), qty: 2 }, { id: homeDishId('weekend', 0), qty: 2 }], menu)
    assert.equal(priced.total, 1000)
    assert.equal(priced.lines[0].name, 'Highlight dish')
    assert.equal(priced.lines[0].price, 180)
    assert.equal(priced.lines[1].price, 320)
  })

  it('leaves the total unknown when a home dish has no price yet', () => {
    const unpriced = { highlights: { items: [{ title: 'Highlight dish', text: 'One', price: null }] }, weekend: home.weekend }
    const menu = orderableMenu(MENU, unpriced)
    const priced = priceItems([{ id: 'home:weekend:1', qty: 1 }, { id: 'home:highlight:1', qty: 1 }], menu)
    assert.equal(priced.total, null)
    assert.deepEqual(priced.lines.map((l) => [l.name, l.qty]), [['Weekend dish', 1], ['Highlight dish', 1]])
  })

  it('keeps home ids out of the menu id namespace and keeps menu dishes orderable', () => {
    const menu = orderableMenu(MENU, home)
    assert.deepEqual(menu.dishes.map((d) => d.id).filter((id) => id.startsWith('home:')), ['home:highlight:1', 'home:weekend:1', 'home:weekend:2'])
    assert.ok(priceItems([{ id: 'sample-ilish', qty: 1 }], menu))
    assert.equal(menu.dishes.filter((d) => d.id === 'sample-ilish').length, 1)
  })

  it('shows home dishes in the cart totals', () => {
    const menu = orderableMenu(MENU, home)
    const lines = cartLines([{ id: 'home:weekend:1', qty: 2 }, { id: 'home:highlight:1', qty: 1 }], menu.dishes)
    assert.deepEqual(summarize(lines), { count: 3, total: 820, unpriced: 0 })
  })
})
