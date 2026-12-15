import { useEffect, useRef } from 'react'
import { Button, Icon } from '@/components/ui'
import { MENU } from '@/content/menu'
import { ROUTES } from '@/constants/routes'
import { cartLines, formatMoney, MAX_QTY, priceLabel, summarize } from '@/lib/cart'
import { orderableMenu } from '@/lib/homeMenu'
import { useCart } from '@/lib/useCart'

/** Floating "Cart" pill; appears once something has been added. */
export function CartButton({ onClick }) {
  const { items } = useCart()
  const { count } = summarize(cartLines(items, orderableMenu().dishes))
  if (!count) return null
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-medium text-white shadow-soft"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <Icon name="bag" className="h-5 w-5" />
      Cart
      <span className="rounded-full bg-white/25 px-2 text-sm">{count}</span>
    </button>
  )
}

/** Slide-in cart: change quantities, remove dishes, see the total. Mount only while open. */
export default function CartDrawer({ onClose }) {
  const ref = useRef(null)
  const cart = useCart()
  const symbol = MENU.meta.currencySymbol
  const lines = cartLines(cart.items, orderableMenu().dishes)
  const { count, total, unpriced } = summarize(lines)

  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}
      aria-labelledby="cart-title"
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-surface p-0 [color:inherit] backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-mustard/50 px-5 py-4">
          <h2 id="cart-title" className="text-2xl font-medium">Your cart {count > 0 && <span className="text-cocoa-400">({count})</span>}</h2>
          <button type="button" onClick={() => ref.current.close()} aria-label="Close cart" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-mustard/15">
            <Icon name="close" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-lg text-cocoa-400">Your cart is empty.</p>
            <Button type="button" variant="outline" onClick={() => ref.current.close()}>Browse the menu</Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-mustard/30 overflow-y-auto px-5">
              {lines.map(({ dish, qty }) => (
                <li key={dish.id} className="flex gap-4 py-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-card bg-mustard/15">
                    {dish.image ? <img src={dish.image} alt="" className="h-full w-full object-cover" /> : <span lang="bn" className="flex h-full items-center justify-center p-1 text-center font-bengali text-sm text-primary">{dish.nameBn}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{dish.nameEn}</p>
                    <p className="text-sm text-cocoa-400">{priceLabel(dish.price, symbol)}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full ring-1 ring-mustard/60">
                        <button type="button" onClick={() => cart.setQty(dish.id, qty - 1)} aria-label={`Decrease ${dish.nameEn}`} className="flex h-8 w-8 items-center justify-center rounded-full"><Icon name="minus" className="h-4 w-4" /></button>
                        <span className="w-7 text-center text-sm font-medium">{qty}</span>
                        <button type="button" onClick={() => cart.setQty(dish.id, qty + 1)} disabled={qty >= MAX_QTY} aria-label={`Increase ${dish.nameEn}`} className="flex h-8 w-8 items-center justify-center rounded-full disabled:opacity-40"><Icon name="plus" className="h-4 w-4" /></button>
                      </div>
                      <button type="button" onClick={() => cart.remove(dish.id)} aria-label={`Remove ${dish.nameEn}`} className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa-400 hover:text-primary"><Icon name="trash" className="h-5 w-5" /></button>
                    </div>
                  </div>
                  {typeof dish.price === 'number' && <p className="font-medium">{formatMoney(dish.price * qty, symbol)}</p>}
                </li>
              ))}
            </ul>
            <footer className="space-y-3 border-t border-mustard/50 px-5 py-4">
              <div className="flex items-baseline justify-between text-lg">
                <span className="font-medium">Total</span>
                <span className="text-2xl font-medium">{formatMoney(total, symbol)}</span>
              </div>
              {unpriced > 0 && <p className="text-sm text-cocoa-400">{unpriced} item{unpriced > 1 ? 's' : ''} with price to be announced not included.</p>}
              <Button to={ROUTES.cart} onClick={onClose} variant="secondary" className="w-full justify-center">
                Review order
              </Button>
              <button type="button" onClick={cart.clear} className="text-sm font-medium text-primary underline">Clear cart</button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  )
}
