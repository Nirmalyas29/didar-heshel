import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { submitEnquiry, validateEnquiry } from '../frontend/src/lib/enquiry.js'

const now = new Date(2026, 11, 14, 1, 0)
const good = { name: 'Test Person', phone: '+91 00000 00000', date: '2026-12-14', occasion: 'puja', guests: '25', location: 'Test area', message: '' }

describe('catering enquiry', () => {
  it('accepts complete details, including today', () => assert.deepEqual(validateEnquiry(good, now), {}))

  it('flags every missing required field', () => {
    const empty = Object.fromEntries(Object.keys(good).map((k) => [k, '']))
    assert.deepEqual(Object.keys(validateEnquiry(empty, now)), ['name', 'phone', 'date', 'occasion', 'guests', 'location'])
  })

  it('rejects past dates, short phones and fractional or zero guests', () => {
    assert.ok(validateEnquiry({ ...good, date: '2026-12-13' }, now).date)
    assert.ok(validateEnquiry({ ...good, phone: '12345' }, now).phone)
    assert.ok(validateEnquiry({ ...good, guests: '2.5' }, now).guests)
    assert.ok(validateEnquiry({ ...good, guests: '0' }, now).guests)
  })

  it('never reports delivery while no backend is connected', async () => {
    assert.deepEqual(await submitEnquiry(good), { delivered: false })
  })
})
