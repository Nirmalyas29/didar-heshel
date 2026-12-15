/*
 * The brain of the FAQ chatbot: no network, no AI service. It matches what a visitor types against the
 * questions and answers saved in the "Contact page" admin section, plus a few built-in topics (hours, phone,
 * ordering…) that read the details saved under "Contact & footer". Pure functions, so they are easy to test.
 */
const STOP = new Set(
  'a an the is are was were do does did can could i we you my me to of for and or in on at it be how what when where who which will would should your our with have has any there please about if this that so as by from'.split(' '),
)

/** Lower-case word stems without filler words, so "delivering", "delivery" and "deliver" all match. */
export function words(text) {
  return (String(text ?? '').toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w).slice(0, 6))
}

const TOPICS = [
  { id: 'hello', keys: ['hello', 'hi', 'hey', 'namaste', 'nomoskar', 'good', 'morning', 'evening'], min: 1 },
  { id: 'thanks', keys: ['thank', 'thanks', 'thx', 'bye'], min: 1 },
  { id: 'hours', keys: ['hour', 'open', 'close', 'timing', 'time', 'schedule'], min: 1 },
  { id: 'phone', keys: ['phone', 'call', 'mobile'], min: 1 },
  { id: 'email', keys: ['email', 'mail'], min: 1 },
  { id: 'address', keys: ['address', 'located', 'visit', 'shop', 'restaurant', 'kitchen'], min: 1 },
  { id: 'order', keys: ['order', 'menu', 'buy', 'dish', 'food', 'price', 'cost'], min: 1 },
]

const hits = (tokens, keys) => tokens.filter((t) => keys.includes(t)).length

const ask = (text) => ({ text, action: 'whatsapp' })

function topicAnswer(id, contact = {}) {
  switch (id) {
    case 'hello':
      return { text: 'Namaskar! I can answer common questions about Didar Heshel. Pick one below or type your own.' }
    case 'thanks':
      return { text: 'You are welcome! Ask anything else whenever you like.' }
    case 'hours':
      return contact.hours ? { text: `Our hours: ${contact.hours}` } : ask('Our opening hours have not been published yet. Ask us on WhatsApp and we will tell you.')
    case 'phone':
      return contact.phone ? { text: `You can call us on ${contact.phone}.` } : ask('A phone number has not been published yet. The quickest way to reach us is WhatsApp.')
    case 'email':
      return contact.email ? { text: `You can email us at ${contact.email}.` } : ask('An email address has not been published yet. The quickest way to reach us is WhatsApp.')
    case 'address':
      return contact.address ? { text: `Find us at ${contact.address}.` } : ask('Our address has not been published yet. Ask us on WhatsApp and we will share it.')
    default:
      return { text: 'You can browse the menu, add dishes to your cart and send your order on WhatsApp. For anything special, message us directly.', action: 'menu' }
  }
}

/**
 * Best reply for what the visitor typed: { text, action? } where action is 'whatsapp' or 'menu'.
 * Saved FAQs win when their words match; otherwise a built-in topic; otherwise an invitation to ask on WhatsApp.
 */
export function answerFor(input, { faqs = [], contact = {} } = {}) {
  const tokens = words(input)
  if (!tokens.length) return { text: 'Could you type your question in a few words?' }

  let best = null
  for (const faq of faqs) {
    const q = new Set(words(faq.q))
    const a = new Set(words(faq.a))
    let score = 0
    for (const t of new Set(tokens)) score += (q.has(t) ? 2 : 0) + (a.has(t) ? 1 : 0)
    if (!best || score > best.score) best = { faq, score }
  }
  const topic = TOPICS.map((t) => ({ ...t, score: hits(tokens, t.keys) * 2 })).sort((a, b) => b.score - a.score)[0]

  // A saved FAQ needs a real match (two question words, or a question word plus an answer word) to beat a topic.
  if (best && best.score >= 3 && best.score >= topic.score) return { text: best.faq.a }
  if (topic.score >= 2) return topicAnswer(topic.id, contact)
  if (best && best.score >= 2) return { text: best.faq.a }
  return ask('I am not sure about that one. Please ask us directly on WhatsApp and we will help.')
}

/** The first few saved questions, shown as tap-to-ask buttons. */
export const suggestions = (faqs, limit = 5) => faqs.filter((f) => f?.q && f?.a).slice(0, limit).map((f) => f.q)
