import { useSyncExternalStore } from 'react'
import { addItem, removeItem, sanitizeItems, setQty } from './cart'

/*
 * Tiny shared store: every component using useCart() sees the same cart, and it survives reloads and other tabs.
 * It stores [{ id, qty }]; the older object-map cart (`dh-cart`) is read once and migrated.
 */
const KEY = 'didar-hensel-cart'
const LEGACY_KEY = 'dh-cart'
const EMPTY = []
const listeners = new Set()
let items = null

function fromStored(value) {
  if (Array.isArray(value)) return sanitizeItems(value)
  if (value && typeof value === 'object') return sanitizeItems(Object.entries(value).map(([id, qty]) => ({ id, qty })))
  return null
}

function read() {
  try {
    return fromStored(JSON.parse(localStorage.getItem(KEY))) ?? fromStored(JSON.parse(localStorage.getItem(LEGACY_KEY))) ?? EMPTY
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
    if (e.key === KEY || e.key === LEGACY_KEY) { items = read(); emit() }
  })
}
const subscribe = (l) => { listeners.add(l); return () => { listeners.delete(l) } }

/* Drawer visibility is shared too, so any Add button or page can pop the cart open. */
let open = false
const openListeners = new Set()
const emitOpen = () => { openListeners.forEach((l) => l()) }
export function openCart() { if (!open) { open = true; emitOpen() } }
export function closeCart() { if (open) { open = false; emitOpen() } }
const subscribeOpen = (l) => { openListeners.add(l); return () => { openListeners.delete(l) } }
export const useCartOpen = () => useSyncExternalStore(subscribeOpen, () => open, () => false)

export function useCart() {
  const list = useSyncExternalStore(subscribe, current, () => EMPTY)
  const cart = Object.fromEntries(list.map((i) => [i.id, i.qty]))
  const count = list.reduce((n, i) => n + i.qty, 0)
  return {
    items: list,
    cart,
    count,
    add: (id, qty = 1) => commit(addItem(current(), id, qty)),
    setQty: (id, qty) => commit(setQty(current(), id, qty)),
    remove: (id) => commit(removeItem(current(), id)),
    clear: () => commit([]),
  }
}
