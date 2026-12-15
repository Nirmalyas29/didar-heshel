/* Order rules shared by the browser and the API. Relative imports only, so Node can load it. */
import { orderableMenu } from './homeMenu.js'

export const STATUSES = {
  pending: 'Pending',
  awaiting_whatsapp: 'WhatsApp Confirmation Awaited',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
}
export const MAX_QTY = 20

export const findDish = (id, menu = orderableMenu()) => menu.dishes.find((d) => d.id === id)
export const money = (n, symbol = orderableMenu().meta.currencySymbol) =>
  n == null ? 'To be confirmed' : `${symbol}${Number(n).toLocaleString('en-IN')}`

/** A cart read back from the browser, without anything that can no longer be ordered. */
export function restoreCart(saved, menu = orderableMenu()) {
  return Object.fromEntries(
    Object.entries(saved ?? {}).filter(([id, qty]) => {
      const dish = findDish(id, menu)
      return dish && dish.availability !== 'soldOut' && Number.isInteger(qty) && qty > 0 && qty <= MAX_QTY
    }),
  )
}

/** Rebuilds lines and total from the menu, never from prices sent by a browser. */
export function priceItems(items, menu = orderableMenu()) {
  if (!Array.isArray(items) || !items.length || items.length > 50) return null
  const seen = new Set()
  const lines = []
  for (const item of items) {
    const dish = findDish(item?.id, menu)
    const qty = item?.qty
    if (!dish || seen.has(dish.id) || dish.availability === 'soldOut' || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null
    seen.add(dish.id)
    lines.push({ id: dish.id, name: dish.nameEn, nameBn: dish.nameBn, qty, price: dish.price })
  }
  const total = lines.some((l) => l.price == null) ? null : lines.reduce((sum, l) => sum + Math.round(l.price * 100) * l.qty, 0) / 100
  return { lines, total }
}

// PostgreSQL rejects NUL, and other control characters have no place in an order.
// oxlint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const text = (v) => (typeof v === 'string' ? v.replace(CONTROL, '').trim() : '')

/** Kitchen time is India time, whatever the visitor's or server's zone. */
export const indiaNow = (now = new Date()) => new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 16)

export function validateCustomer(input, now = new Date()) {
  const v = Object.fromEntries(['name', 'phone', 'address', 'date', 'time', 'instructions'].map((k) => [k, text(input?.[k])]))
  v.name = v.name.replace(/\s+/g, ' ')
  v.phone = v.phone.replace(/\s+/g, ' ')
  const errors = {}
  if (v.name.length < 2 || v.name.length > 80) errors.name = 'Enter your name (2 to 80 characters).'
  const digits = v.phone.replace(/\D/g, '')
  if (!/^\+?[\d\s()-]{10,20}$/.test(v.phone) || digits.length < 10 || digits.length > 15) errors.phone = 'Enter a valid phone number.'
  if (v.address.length < 10 || v.address.length > 400) errors.address = 'Enter the full delivery address (10 to 400 characters).'
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(v.date) && new Date(`${v.date}T00:00:00Z`).toJSON()?.startsWith(v.date)
  if (!validDate || v.date < indiaNow(now).slice(0, 10)) errors.date = 'Choose today or a later date.'
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time)) errors.time = 'Choose a time.'
  else if (!errors.date && `${v.date}T${v.time}` <= indiaNow(now)) errors.time = 'Choose a later time (India time).'
  if (v.instructions.length > 500) errors.instructions = 'Keep instructions within 500 characters.'
  return { values: v, errors }
}

export function whatsappOrderMessage(o) {
  return [
    `Hello Didar Heshel, I would like to order.`,
    `Order ID: ${o.id}`,
    `Name: ${o.customer_name}`,
    `Phone: ${o.phone}`,
    `Address: ${o.address}`,
    `Preferred: ${o.preferred_date.split('-').reverse().join('/')} at ${o.preferred_time.slice(0, 5)}`,
    '',
    ...o.items.map((l) => `${l.qty} x ${l.name}${l.price == null ? '' : ` = ${money(l.price * l.qty)}`}`),
    `Total: ${money(o.total)}`,
    ...(o.instructions ? [`Instructions: ${o.instructions}`] : []),
    '',
    'Please confirm availability.',
  ].join('\n')
}
