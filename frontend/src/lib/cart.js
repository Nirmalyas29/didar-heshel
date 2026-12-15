/*
 * Cart logic — pure functions, no React, no browser APIs (so it is unit-tested in tests/cart.test.js).
 * The cart stores only [{ id, qty }]; names, prices and images are always read from MENU, so an admin
 * price change is reflected in the cart immediately and a deleted dish simply drops out.
 */
export const MAX_QTY = 20

export const clampQty = (n) => Math.min(MAX_QTY, Math.max(0, Math.floor(Number(n)) || 0))

export function sanitizeItems(raw) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const out = []
  for (const row of raw) {
    const id = typeof row?.id === 'string' ? row.id : ''
    const qty = clampQty(row?.qty)
    if (!id || !qty || seen.has(id)) continue
    seen.add(id)
    out.push({ id, qty })
  }
  return out
}

export function addItem(items, id, qty = 1) {
  const add = clampQty(qty)
  if (!add) return items
  if (!items.some((i) => i.id === id)) return [...items, { id, qty: add }]
  return items.map((i) => (i.id === id ? { ...i, qty: clampQty(i.qty + add) } : i))
}

export function setQty(items, id, qty) {
  const q = clampQty(qty)
  return q === 0 ? items.filter((i) => i.id !== id) : items.map((i) => (i.id === id ? { ...i, qty: q } : i))
}

export const removeItem = (items, id) => items.filter((i) => i.id !== id)

/** Joins cart rows to dishes. Dishes that no longer exist or are sold out are left out. */
export function cartLines(items, dishes) {
  const byId = new Map(dishes.map((d) => [d.id, d]))
  return items
    .map((i) => ({ dish: byId.get(i.id), qty: i.qty }))
    .filter((l) => l.dish && l.dish.availability !== 'soldOut')
}

/** Total counts priced dishes only; dishes with no price yet are reported separately, never guessed. */
export function summarize(lines) {
  let count = 0
  let total = 0
  let unpriced = 0
  for (const { dish, qty } of lines) {
    count += qty
    if (typeof dish.price === 'number') total += dish.price * qty
    else unpriced += qty
  }
  return { count, total, unpriced }
}

export function formatMoney(amount, symbol = '₹') {
  return `${symbol}${Number(amount).toLocaleString('en-IN')}`
}

export const priceLabel = (price, symbol) => (typeof price === 'number' ? formatMoney(price, symbol) : 'Price to be announced')
