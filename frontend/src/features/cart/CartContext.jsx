import { createContext, useContext, useEffect, useState } from 'react'
import { MAX_QTY, restoreCart } from '@/lib/order'

const CartContext = createContext(null)
const KEY = 'dh-cart'

function load() {
  try {
    return restoreCart(JSON.parse(localStorage.getItem(KEY)))
  } catch {
    return {}
  }
}

/** Holds only dish ids and quantities; no personal details are stored in the browser. */
export function CartProvider({ children }) {
  const [cart, setCart] = useState(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)) } catch { /* private mode */ }
  }, [cart])
  const setQty = (id, qty) =>
    setCart((c) => {
      const next = { ...c }
      if (qty > 0) next[id] = Math.min(MAX_QTY, qty)
      else delete next[id]
      return next
    })
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  return <CartContext value={{ cart, count, setQty, clear: () => setCart({}) }}>{children}</CartContext>
}

// oxlint-disable-next-line react/only-export-components
export const useCart = () => useContext(CartContext)
