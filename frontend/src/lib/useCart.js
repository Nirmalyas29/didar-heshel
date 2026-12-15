import { useSyncExternalStore } from 'react'
import { addItem, removeItem, sanitizeItems, setQty } from './cart'

/* Tiny shared store: every component using useCart() sees the same cart, and it survives reloads and other tabs. */
const KEY = 'didar-heshel-cart'
const EMPTY = []
const listeners = new Set()
let items = null

function read() {
  try {
    return sanitizeItems(JSON.parse(localStorage.getItem(KEY)))
  } catch {
    return EMPTY
  }
}
const current = () => (items ??= read())
function emit() { listeners.forEach((l) => l()) }
function commit(next) {
  items = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: cart still works for this visit */ }
  emit()
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { items = read(); emit() }
  })
}
const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

export function useCart() {
  const list = useSyncExternalStore(subscribe, current, () => EMPTY)
  return {
    items: list,
    add: (id, qty = 1) => commit(addItem(current(), id, qty)),
    setQty: (id, qty) => commit(setQty(current(), id, qty)),
    remove: (id) => commit(removeItem(current(), id)),
    clear: () => commit([]),
  }
}
