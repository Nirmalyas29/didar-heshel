import Stepper from '@/components/order/Stepper'
import { Photo } from '@/components/ui'
import { AVAILABILITY } from '@/content/menu'
import { cn } from '@/lib/cn'
import { formatPrice } from '@/lib/menu'

const pills = {
  available: 'bg-forest-100 text-secondary',
  limited: 'bg-mustard-100 text-cocoa',
  soldOut: 'bg-cocoa-100 text-cocoa',
  tbc: 'bg-cream-deep text-cocoa-400',
}
/** One dish, with quantity controls tied to the cart. */
export default function MenuCard({ dish, category }) {
  const soldOut = dish.availability === 'soldOut'
  const price = formatPrice(dish.price)

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card bg-cream-light shadow-soft ring-1 ring-mustard/25">
      <div className="m-3 aspect-[5/4] overflow-hidden rounded-t-[3rem] rounded-b-2xl">
        <Photo src={dish.image} alt={dish.nameEn} motif={category.motif} tone={category.tone} />
      </div>
      <div className="flex flex-1 flex-col px-5 pt-2 pb-5">
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <span className={cn('rounded-full px-2.5 py-1', pills[dish.availability])}>{AVAILABILITY[dish.availability]}</span>
          {dish.weekendSpecial && <span className="rounded-full bg-accent px-2.5 py-1 text-cocoa">Weekend special</span>}
          {dish.sample && <span className="rounded-full border border-cocoa/30 px-2.5 py-1 text-cocoa-400">Sample</span>}
        </div>
        <h3 className="mt-3">
          <span className="block font-bengali text-2xl leading-snug text-primary">{dish.nameBn}</span>
          <span className="block text-xl font-semibold">{dish.nameEn}</span>
        </h3>
        <p className="mt-2 text-cocoa-400">{dish.description}</p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-mustard/30 pt-4">
          <p className={cn('font-medium', !price && 'text-sm text-cocoa-400 italic')}>{price ?? 'Price to be announced'}</p>
          <Stepper id={dish.id} name={dish.nameEn} disabled={soldOut} />
        </div>
      </div>
    </article>
  )
}
