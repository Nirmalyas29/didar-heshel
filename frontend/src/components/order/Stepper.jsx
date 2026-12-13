import { useCart } from '@/features/cart/CartContext'
import { MAX_QTY } from '@/lib/order'

const btn = 'inline-flex h-11 w-11 items-center justify-center text-xl text-primary hover:bg-cream-deep disabled:pointer-events-none disabled:opacity-40'

export default function Stepper({ id, name, disabled }) {
  const { cart, setQty } = useCart()
  const qty = cart[id] ?? 0
  return (
    <div role="group" aria-label={`Quantity for ${name}`} className="inline-flex items-center rounded-full border border-mustard/60">
      <button type="button" aria-label={`Decrease ${name}`} className={btn} disabled={qty === 0} onClick={() => setQty(id, qty - 1)}>−</button>
      <span className="w-7 text-center font-medium" aria-live="polite">{qty}</span>
      <button type="button" aria-label={`Increase ${name}`} className={btn} disabled={disabled || qty >= MAX_QTY} onClick={() => setQty(id, qty + 1)}>+</button>
    </div>
  )
}
