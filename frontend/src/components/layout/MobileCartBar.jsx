import { useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'
import { money, priceItems } from '@/lib/order'
import { openCart } from '@/lib/useCart'

/** A floating "review order" bar on every public page while the cart has something in it. */
export default function MobileCartBar() {
  const { cart, count } = useCart()
  const { pathname } = useLocation()
  if (count === 0 || pathname === ROUTES.cart || pathname.startsWith(ROUTES.admin)) return null

  const priced = priceItems(Object.entries(cart).map(([id, qty]) => ({ id, qty })))
  const summary = priced && priced.total != null ? money(priced.total) : null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <button
        type="button"
        onClick={openCart}
        className="animate-fade-up pointer-events-auto flex w-full max-w-md items-center justify-between gap-4 rounded-[0.25rem] bg-cocoa px-5 py-3.5 text-cream shadow-lifted transition-colors hover:bg-cocoa-dark"
      >
        <span className="flex items-center gap-3">
          <Icon name="bag" />
          <span className="font-medium">{count === 1 ? '1 item' : `${count} items`}</span>
          {summary && <span className="text-cream/70">· {summary}</span>}
        </span>
        <span className="flex items-center gap-2 font-medium text-mustard">
          Review order <Icon name="arrow" className="h-4 w-4" />
        </span>
      </button>
    </div>
  )
}
