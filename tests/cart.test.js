import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { addItem, cartLines, clampQty, MAX_QTY, priceLabel, removeItem, sanitizeItems, setQty, summarize } from '../frontend/src/lib/cart.js'

const dishes = [
  { id: 'a', price: 250, availability: 'available' },
  { id: 'b', price: null, availability: 'tbc' },
  { id: 'c', price: 100, availability: 'soldOut' },
]

describe('cart', () => {
  it('adds new dishes and merges repeats', () => {
    let items = addItem([], 'a', 2)
    items = addItem(items, 'a', 1)
    items = addItem(items, 'b')
    assert.deepEqual(items, [{ id: 'a', qty: 3 }, { id: 'b', qty: 1 }])
  })
  it('caps quantity and ignores bad input', () => {
    assert.equal(clampQty(999), MAX_QTY)
    assert.equal(clampQty('x'), 0)
    assert.deepEqual(addItem([], 'a', 0), [])
    assert.equal(addItem([{ id: 'a', qty: MAX_QTY }], 'a', 5)[0].qty, MAX_QTY)
  })
  it('setQty to 0 removes; removeItem removes', () => {
    assert.deepEqual(setQty([{ id: 'a', qty: 2 }], 'a', 0), [])
    assert.deepEqual(setQty([{ id: 'a', qty: 2 }], 'a', 5), [{ id: 'a', qty: 5 }])
    assert.deepEqual(removeItem([{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }], 'a'), [{ id: 'b', qty: 1 }])
  })
  it('totals priced dishes only, counts unpriced, drops sold-out and unknown dishes', () => {
    const lines = cartLines([{ id: 'a', qty: 2 }, { id: 'b', qty: 3 }, { id: 'c', qty: 1 }, { id: 'zzz', qty: 1 }], dishes)
    assert.equal(lines.length, 2)
    assert.deepEqual(summarize(lines), { count: 5, total: 500, unpriced: 3 })
  })
  it('sanitizes stored data', () => {
    assert.deepEqual(sanitizeItems([{ id: 'a', qty: 2 }, { id: 'a', qty: 5 }, { id: '', qty: 1 }, { id: 'b', qty: -1 }, null]), [{ id: 'a', qty: 2 }])
    assert.deepEqual(sanitizeItems('nope'), [])
  })
  it('labels prices', () => {
    assert.equal(priceLabel(1250, '₹'), '₹1,250')
    assert.equal(priceLabel(null, '₹'), 'Price to be announced')
  })
})
