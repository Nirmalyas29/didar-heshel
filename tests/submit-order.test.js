import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { restoreCart } from '../frontend/src/lib/order.js'
import { placeOrder } from '../frontend/src/lib/placeOrder.js'
import { orderBody } from './helpers/api.js'

const input = orderBody().customer
const items = [{ id: 'sample-thali', qty: 1 }, { id: 'sample-dal', qty: 2 }]
const failure = (status) => Object.assign(new Error('failed'), { status })

function fakeStorage() {
  const data = new Map()
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
}

/** `replies` are consumed one per request: an Error is thrown, anything else returned. */
function harness(...replies) {
  const sent = []
  const events = []
  const storage = fakeStorage()
  const submit = (extra) =>
    placeOrder({
      items,
      input,
      storage,
      memory: {},
      onSaved: (order) => events.push(`whatsapp:${order.id}`),
      post: async (body) => {
        sent.push(body)
        events.push('post')
        const reply = replies.shift() ?? { order: { id: 'DH-1' } }
        if (reply instanceof Error) throw reply
        events.push('stored')
        return reply
      },
      ...extra,
    })
  return { sent, events, storage, submit }
}

describe('placing an order from the browser', () => {
  it('opens WhatsApp only after the server has stored the order', async () => {
    const { events, submit } = harness()
    await submit()
    assert.deepEqual(events, ['post', 'stored', 'whatsapp:DH-1'])
  })

  it('never opens WhatsApp on failure or a reply without an order', async () => {
    for (const reply of [failure(500), failure(429), failure(0), null, {}, { order: {} }]) {
      const { events, submit } = harness(reply === null ? { order: null } : reply)
      await assert.rejects(submit())
      assert.ok(!events.some((e) => e.startsWith('whatsapp')))
    }
  })

  it('sends nothing when the details are invalid', async () => {
    const { sent, submit } = harness()
    const result = await submit({ input: { ...input, phone: '1' } })
    assert.ok(result.errors.phone)
    assert.equal(sent.length, 0)
  })

  it('reuses the request ID after a lost response and a page reload', async () => {
    const { sent, submit } = harness(failure(0))
    await assert.rejects(submit())
    // `memory` is fresh on every call here, as after a reload; only storage survives. Order of items is irrelevant.
    await submit({ items: [...items].reverse(), input: { ...input, name: ` ${input.name} ` } })
    assert.equal(sent[1].requestId, sent[0].requestId)
  })

  it('still retries after the preferred time has passed', async () => {
    const { sent, submit } = harness(failure(500))
    await assert.rejects(submit({ now: new Date('2098-12-31T00:00:00Z') }))
    await submit({ now: new Date('2099-06-01T00:00:00Z') })
    assert.equal(sent.length, 2)
    assert.equal(sent[1].requestId, sent[0].requestId)
  })

  it('remembers an earlier attempt after the details are changed and changed back', async () => {
    const { sent, submit } = harness(failure(0), failure(0))
    await assert.rejects(submit())
    await assert.rejects(submit({ input: { ...input, instructions: 'extra' } }))
    await submit()
    assert.notEqual(sent[1].requestId, sent[0].requestId)
    assert.equal(sent[2].requestId, sent[0].requestId)
  })

  it('uses a new ID after a success or a definite rejection', async () => {
    const { sent, submit } = harness({ order: { id: 'DH-1' } }, failure(422))
    await submit()
    await assert.rejects(submit())
    await submit()
    assert.equal(new Set(sent.map((b) => b.requestId)).size, 3)
  })

  it('works when storage is blocked', async () => {
    const memory = {}
    const storage = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    const { sent, submit } = harness(failure(0))
    await assert.rejects(submit({ storage, memory }))
    await submit({ storage, memory })
    assert.equal(sent[1].requestId, sent[0].requestId)
  })

  it('keeps no personal details in browser storage', async () => {
    const { storage, submit } = harness(failure(0))
    await assert.rejects(submit())
    const stored = [...storage.data.values()].join()
    for (const value of [input.name, input.phone, input.address]) assert.ok(!stored.includes(value))
  })
})

describe('restoring a saved cart', () => {
  it('drops unknown dishes and impossible quantities', () => {
    assert.deepEqual(restoreCart({ 'sample-thali': 2, gone: 1, 'sample-dal': 99, 'sample-doi': -1 }), { 'sample-thali': 2 })
    assert.deepEqual(restoreCart(null), {})
  })
})
