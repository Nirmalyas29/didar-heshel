import Stepper from '@/components/order/Stepper'
import { Photo } from '@/components/ui'
import { AVAILABILITY } from '@/content/menu'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/menu'
import { openCart } from '@/lib/useCart'

// A coloured dot plus words: the state never depends on colour alone.
const dots = {
  available: 'bg-secondary',
  limited: 'bg-mustard-dark',
  soldOut: 'bg-cocoa-300',
  tbc: 'bg-cocoa-200',
}

/** One dish, with quantity controls tied to the cart. */
export default function MenuCard({ dish, category }) {
  const soldOut = dish.availability === 'soldOut'
  const price = formatPrice(dish.price)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card bg-cream-light ring-1 ring-mustard/30 transition-[box-shadow,transform] duration-500 ease-out-soft hover:-translate-y-0.5 hover:shadow-lifted">
      <div className={cn('img-zoom relative aspect-[4/3] overflow-hidden', soldOut && 'grayscale')}>
        <Photo src={dish.image} alt={dish.nameEn} motif={category.motif} tone={category.tone} />
        {dish.weekendSpecial && (
          <span className="absolute top-0 left-0 bg-accent px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.14em] text-cocoa uppercase">Weekend special</span>
        )}
        {dish.sample && (
          <span className="absolute right-2 bottom-2 rounded-sm bg-cocoa/75 px-2 py-0.5 text-[0.7rem] tracking-wide text-cream">Sample</span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5">
        <p className="flex items-center gap-2 text-[0.8rem] text-cocoa-400">
          <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', dots[dish.availability])} />
          {AVAILABILITY[dish.availability]}
        </p>
        <h3 className="mt-3">
          <span lang="bn" className="block font-bengali text-[1.65rem] leading-snug text-primary">{dish.nameBn}</span>
          <span className="block font-display text-[1.45rem] leading-tight font-semibold">{dish.nameEn}</span>
        </h3>
        <p className="mt-2 text-[0.95rem] text-cocoa-400">{dish.description}</p>

        <div className="relative z-20 mt-auto flex items-center justify-between gap-3 border-t border-mustard/35 pt-4">
          {price ? (
            <p className="font-display text-[1.7rem] leading-none font-semibold tabular-nums">{price}</p>
          ) : (
            <p className="text-sm text-cocoa-400 italic">Price to be announced</p>
          )}
          <Stepper id={dish.id} name={dish.nameEn} disabled={soldOut} onAdd={openCart} />
        </div>
      </div>
    </article>
  )
}
