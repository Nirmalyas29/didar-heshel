import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { answerFor, suggestions, words } from '../frontend/src/lib/faqBot.js'

const faqs = [
  { q: 'How far in advance should I book?', a: 'Please ask as early as you can, with your date.' },
  { q: 'Can the menu be changed to suit us?', a: 'Tell us about foods your guests avoid or are allergic to.' },
  { q: 'Do you deliver, or can I pick up?', a: 'Delivery and pickup options, and any charges, will be confirmed.' },
  { q: 'Does an enquiry confirm my event?', a: 'No. Nothing is booked until agreed with you directly.' },
]
const contact = { hours: 'Daily 11am to 9pm', phone: '+91 98300 00000', email: '', address: '' }
const ask = (q, c = contact) => answerFor(q, { faqs, contact: c })

describe('faq chatbot answers', () => {
  it('matches a saved FAQ even when worded differently', () => {
    assert.equal(ask('do you do delivery?').text, faqs[2].a)
    assert.equal(ask('how early must I book').text, faqs[0].a)
    assert.equal(ask('is my event confirmed by an enquiry').text, faqs[3].a)
    assert.equal(ask('allergic guests').text, faqs[1].a)
  })

  it('answers hours and phone from the saved contact details', () => {
    assert.match(ask('What are your opening hours?').text, /Daily 11am to 9pm/)
    assert.match(ask('phone number please').text, /98300 00000/)
  })

  it('sends visitors to WhatsApp when a detail has not been published', () => {
    const email = ask('what is your email')
    assert.equal(email.action, 'whatsapp')
    assert.match(email.text, /not been published/)
    assert.equal(ask('where is your address', {}).action, 'whatsapp')
  })

  it('points ordering questions at the menu', () => {
    assert.equal(ask('how do I order food').action, 'menu')
  })

  it('greets, thanks, and handles empty or unknown input', () => {
    assert.match(ask('hello').text, /Namaskar/)
    assert.match(ask('thanks!').text, /welcome/i)
    assert.match(ask('???').text, /few words/)
    const unknown = ask('do you sell spaceships')
    assert.equal(unknown.action, 'whatsapp')
  })

  it('stems words and lists suggestions from saved questions only', () => {
    assert.deepEqual(words('Delivering the meals'), words('deliver meal'))
    assert.equal(words('delivery')[0], words('deliver')[0])
    assert.deepEqual(suggestions([...faqs, { q: '', a: 'x' }, { q: 'No answer' }], 3), faqs.slice(0, 3).map((f) => f.q))
  })

  it('works with no saved FAQs at all', () => {
    assert.equal(answerFor('how far in advance', { faqs: [], contact }).action, 'whatsapp')
  })
})
