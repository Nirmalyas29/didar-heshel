import { Icon } from '@/components/ui'
import { useCart } from '@/features/cart/CartContext'
import { MAX_QTY } from '@/lib/order'
import { cn } from '@/lib/cn'

const btn = 'inline-flex h-11 w-11 items-center justify-center transition-colors disabled:pointer-events-none disabled:opacity-40'
const TONES = {
  default: {
    add: 'border-primary/70 text-primary hover:bg-primary hover:text-cream',
    group: 'border-primary/70',
    icon: 'text-primary hover:bg-primary hover:text-cream',
  },
  onDark: {
    add: 'border-mustard/70 text-mustard hover:bg-mustard hover:text-cocoa',
    group: 'border-mustard/70',
    icon: 'text-mustard hover:bg-mustard hover:text-cocoa',
  },
}

/** "Add" until the dish is in the cart, then a quantity stepper. */
export default function Stepper({ id, name, disabled, className, onAdd, tone = 'default' }) {
  const { cart, add, setQty } = useCart()
  const qty = cart[id] ?? 0
  const styles = TONES[tone] ?? TONES.default

  if (qty === 0) {
    return (
      <button
        type="button"
        aria-label={`Add ${name} to your order`}
        disabled={disabled}
        onClick={() => { add(id, 1); onAdd?.() }}
        className={cn(
          'inline-flex h-11 items-center gap-2 rounded-[0.25rem] border px-5 font-medium transition-colors duration-300 active:translate-y-px disabled:pointer-events-none disabled:border-cocoa/20 disabled:text-cocoa-300',
          styles.add,
          className,
        )}
      >
        <Icon name="plus" className="h-4 w-4" />
        {disabled ? 'Unavailable' : 'Add'}
      </button>
    )
  }

  return (
    <div role="group" aria-label={`Quantity for ${name}`} className={cn('inline-flex items-center overflow-hidden rounded-[0.25rem] border', styles.group, className)}>
      <button type="button" aria-label={qty === 1 ? `Remove ${name} from your order` : `Decrease ${name}`} className={cn(btn, styles.icon)} onClick={() => setQty(id, qty - 1)}>
        <Icon name={qty === 1 ? 'trash' : 'minus'} className="h-4 w-4" />
      </button>
      <span className="w-8 text-center font-medium tabular-nums" aria-live="polite">{qty}</span>
      <button type="button" aria-label={`Increase ${name}`} className={cn(btn, styles.icon)} disabled={disabled || qty >= MAX_QTY} onClick={() => setQty(id, qty + 1)}>
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  )
}
