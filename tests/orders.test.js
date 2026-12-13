import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { priceItems, validateCustomer, whatsappOrderMessage } from '../frontend/src/lib/order.js'
import { isAdmin, sessionCookie } from '../server/lib/adminAuth.js'

describe('orders', () => {
  it('rejects bad carts and leaves unpriced totals unknown', () => {
    assert.equal(priceItems([{ id: 'nope', qty: 1 }]), null)
    assert.equal(priceItems([{ id: 'sample-thali', qty: 0 }]), null)
    assert.equal(priceItems([{ id: 'sample-thali', qty: 2, price: 1 }]).total, null)
  })
  it('requires a future India time', () => {
    const c = { name: 'Test', phone: '0000000000', address: 'Test address only', date: '2026-12-14', time: '09:00' }
    assert.ok(validateCustomer(c, new Date('2026-12-14T05:00:00Z')).errors.time)
    assert.deepEqual(validateCustomer({ ...c, time: '12:00' }, new Date('2026-12-14T05:00:00Z')).errors, {})
  })
  it('puts the order ID and total in the message', () => {
    const m = whatsappOrderMessage({ id: 'DH-TEST', preferred_date: '2026-12-15', preferred_time: '12:00', items: [{ name: 'Item', qty: 2, price: null }], total: null, instructions: '' })
    assert.match(m, /Order ID: DH-TEST[\s\S]*2 x Item\nTotal: To be confirmed/)
  })
  it('accepts only untampered, unexpired sessions', () => {
    process.env.ADMIN_PASSWORD = 'test-only-password'
    process.env.ADMIN_SESSION_SECRET = 'x'.repeat(32)
    const cookie = sessionCookie(0).split(';')[0]
    assert.ok(isAdmin({ headers: { cookie } }, 1))
    assert.ok(!isAdmin({ headers: { cookie: `${cookie}x` } }, 1))
    assert.ok(!isAdmin({ headers: { cookie } }, 9e12))
  })
})
