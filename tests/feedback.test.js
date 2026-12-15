import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ContentError, mergeContent, sanitizeSection, sectionByKey } from '../frontend/src/lib/contentSchema.js'
import { FEEDBACK } from '../frontend/src/content/feedback.js'
import { ratingSummary, visibleFeedback } from '../frontend/src/lib/feedback.js'

const item = (id, rating, extra = {}) => ({ id, name: `Guest ${id}`, place: '', rating, text: 'Lovely food.', ...extra })

describe('guest feedback content', () => {
  it('is an admin section and ships empty (no invented reviews)', () => {
    assert.ok(sectionByKey('feedback'))
    assert.deepEqual(FEEDBACK.items, [])
    assert.deepEqual(visibleFeedback(FEEDBACK), [])
  })
  it('accepts feedback, trims text, and nulls an empty place', () => {
    const saved = sanitizeSection('feedback', { items: [item('a', 5, { name: '  Riya  ' })], summary: { overall: 4.8, count: '126' } })
    assert.equal(saved.items[0].name, 'Riya')
    assert.equal(saved.items[0].place, null)
    assert.deepEqual(saved.summary, { overall: 4.8, count: 126 })
  })
  it('allows empty overall rating and count (calculated instead)', () => {
    assert.deepEqual(sanitizeSection('feedback', { summary: { overall: null, count: '' } }).summary, { overall: null, count: null })
  })
  it('rejects out-of-range or fractional stars, a rating above 5, and duplicate ids', () => {
    assert.throws(() => sanitizeSection('feedback', { items: [item('a', 6)] }), ContentError)
    assert.throws(() => sanitizeSection('feedback', { items: [item('a', 0)] }), ContentError)
    assert.throws(() => sanitizeSection('feedback', { items: [item('a', 4.5)] }), ContentError)
    assert.throws(() => sanitizeSection('feedback', { summary: { overall: 5.5 } }), ContentError)
    assert.throws(() => sanitizeSection('feedback', { items: [item('a', 5), item('a', 4)] }), ContentError)
  })
  it('saved feedback merges over the empty default', () => {
    const merged = mergeContent(FEEDBACK, sanitizeSection('feedback', { items: [item('a', 5), item('b', 4)] }))
    assert.equal(merged.items.length, 2)
    assert.equal(merged.heading.title, 'What our guests say')
  })
})

describe('rating summary', () => {
  it('averages the shown feedback to one decimal', () => {
    const fb = { summary: { overall: null, count: null }, items: [item('a', 5), item('b', 5), item('c', 4)] }
    assert.deepEqual(ratingSummary(fb), { overall: 4.7, count: 3 })
  })
  it("uses the admin's own overall rating and count when set", () => {
    const fb = { summary: { overall: 4.8, count: 126 }, items: [item('a', 3)] }
    assert.deepEqual(ratingSummary(fb), { overall: 4.8, count: 126 })
  })
  it('hides incomplete entries and reports no rating when there are none', () => {
    const fb = { summary: {}, items: [item('a', 5, { text: '' }), item('b', 5, { name: '' })] }
    assert.deepEqual(visibleFeedback(fb), [])
    assert.deepEqual(ratingSummary(fb), { overall: null, count: 0 })
  })
})
