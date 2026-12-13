/* Submitting an order, kept out of the page so it can be tested. Relative imports only. */
import { validateCustomer } from './order.js'

// Holds a hash of each unfinished attempt and its request ID. No personal details are stored.
const KEY = 'dh-order-attempts'

async function hash(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

function read(storage) {
  try { return JSON.parse(storage?.getItem(KEY)) ?? {} } catch { return {} }
}
function write(storage, attempts) {
  try { storage?.setItem(KEY, JSON.stringify(attempts)) } catch { /* private mode */ }
}

/**
 * Sends the order, then calls `onSaved` only once the server has returned a stored order.
 * Resolves to { errors } when nothing was sent, or { order }. Throws when the server or network fails.
 * The same cart and details always reuse one request ID, even after a reload, so a retry cannot duplicate.
 */
export async function placeOrder({ items, input, post, onSaved, storage, memory = {}, now }) {
  const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id))
  const { values, errors } = validateCustomer(input, now)
  const signature = await hash(JSON.stringify([sorted, values]))
  Object.assign(memory, read(storage))

  let requestId = memory[signature]
  // A retry goes to the server even if its time has since passed: it may already be saved.
  if (!requestId) {
    if (Object.keys(errors).length) return { errors }
    requestId = memory[signature] = crypto.randomUUID()
    write(storage, memory)
  }

  let data
  try {
    data = await post({ requestId, items: sorted, customer: values })
  } catch (error) {
    // The server checks for a saved copy before rejecting, so nothing is stored under this ID.
    if (error.status === 400 || error.status === 422) {
      delete memory[signature]
      write(storage, memory)
    }
    throw error
  }
  if (!data?.order?.id) throw new Error('No order ID')

  // Forget finished attempts, so ordering the same food again later makes a new order.
  for (const key of Object.keys(memory)) delete memory[key]
  write(storage, memory)
  onSaved(data.order)
  return { order: data.order }
}
