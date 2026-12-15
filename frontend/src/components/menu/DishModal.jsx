import { useEffect, useRef, useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { AVAILABILITY, MENU } from '@/content/menu'
import { MAX_QTY, priceLabel } from '@/lib/cart'
import { useCart } from '@/lib/useCart'

/*
 * Dish popup: photo, names, description, price, quantity and a working "Add to cart".
 * Built on the native <dialog>, so Esc, focus trapping and an inert page behind it come from the browser.
 * Mount it only while a dish is selected (MenuPage does); it opens itself on mount.
 */
export default function DishModal({ dish, category, onClose, onOpenCart }) {
  const ref = useRef(null)
  const timer = useRef(0)
  const cart = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const symbol = MENU.meta.currencySymbol
  const soldOut = dish.availability === 'soldOut'
  const inCart = cart.items.find((i) => i.id === dish.id)?.qty ?? 0

  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = ''; clearTimeout(timer.current) }
  }, [])

  function addToCart() {
    cart.add(dish.id, qty)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 2000)
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close() }}
      aria-labelledby="dish-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-card bg-surface p-0 shadow-soft [color:inherit] backdrop:bg-black/60"
    >
      <div className="animate-fade-up relative grid max-h-[90dvh] overflow-y-auto sm:grid-cols-2">
        <button
          type="button"
          onClick={() => ref.current.close()}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 shadow-soft ring-1 ring-mustard/40 hover:bg-surface"
        >
          <Icon name="close" />
        </button>

        <div className="aspect-[4/3] w-full bg-mustard/15 sm:aspect-auto sm:min-h-full">
          {dish.image && !imageFailed ? (
            <img src={dish.image} alt={dish.nameEn} onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
              <span lang="bn" className="font-bengali text-4xl text-primary">{dish.nameBn}</span>
              <span className="text-sm text-cocoa-400">Photo coming soon</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 p-6 sm:p-8">
          <div>
            {category && <p className="text-sm font-medium uppercase tracking-wide text-primary">{category.name}</p>}
            <h2 id="dish-modal-title" className="mt-1 text-3xl font-medium sm:text-4xl">{dish.nameEn}</h2>
            <p lang="bn" className="mt-1 font-bengali text-xl text-primary">{dish.nameBn}</p>
          </div>

          <p className="text-cocoa-400">{dish.description}</p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="text-2xl font-medium">{priceLabel(dish.price, symbol)}</p>
            <span className="text-sm text-cocoa-400">{AVAILABILITY[dish.availability] ?? ''}</span>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-2">
            {!soldOut && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center rounded-full ring-1 ring-mustard/60">
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity" className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-40">
                    <Icon name="minus" />
                  </button>
                  <span aria-live="polite" className="w-8 text-center font-medium">{qty}</span>
                  <button type="button" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY} aria-label="Increase quantity" className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-40">
                    <Icon name="plus" />
                  </button>
                </div>
              </div>
            )}

            <Button type="button" onClick={addToCart} disabled={soldOut} className="w-full justify-center">
              <Icon name={added ? 'check' : 'bag'} className="h-5 w-5" />
              {soldOut ? 'Sold out' : added ? 'Added to cart' : 'Add to cart'}
              {!soldOut && typeof dish.price === 'number' && !added && <span>· {priceLabel(dish.price * qty, symbol)}</span>}
            </Button>

            {inCart > 0 && (
              <button type="button" onClick={onOpenCart} className="text-sm font-medium text-primary underline">
                {inCart} in your cart · View cart
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}
