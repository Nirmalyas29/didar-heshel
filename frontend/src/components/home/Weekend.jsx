import Stepper from '@/components/order/Stepper'
import { Button, Photo, Section, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'
import { homeDishId } from '@/lib/homeMenu'
import { formatPrice } from '@/lib/menu'
import { openCart } from '@/lib/useCart'

/** Set like a printed menu: dish, dotted leader, price. */
export default function Weekend() {
  const { eyebrow, title, text, note, items } = HOME.weekend
  return (
    <Section tone="forest">
      <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="reveal lg:sticky lg:top-28 lg:self-start">
          <p lang="bn" className="font-bengali text-2xl text-mustard-300">{eyebrow}</p>
          <h2 className="mt-3 text-[2.5rem] leading-[1.06] font-medium sm:text-5xl lg:text-[3.5rem]">{title}</h2>
          <p className="mt-6 max-w-md text-lg text-cream/80">{text}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <WhatsAppButton variant="accent" />
            <Button to={ROUTES.menu} variant="outlineLight">See the full menu</Button>
          </div>
        </div>

        <div>
          <ul className="divide-y divide-cream/15 border-y border-cream/15">
            {items.map((item, i) => (
              <li key={i} className="group reveal flex gap-5 py-6 sm:gap-7">
                <div className="img-zoom h-24 w-24 shrink-0 self-start overflow-hidden rounded-[0.25rem] sm:h-32 sm:w-32">
                  <Photo src={item.image} alt={item.title} motif={item.motif} tone="mustard" />
                </div>
                <div className="min-w-0 flex-1 self-center">
                  <div className="flex items-baseline gap-3">
                    <h3 className="text-2xl font-medium sm:text-[1.7rem]">{item.title}</h3>
                    {typeof item.price === 'number' && (
                      <>
                        <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-0.3rem] border-b border-dotted border-cream/40" />
                        <span className="font-display text-2xl font-medium text-mustard-300">{formatPrice(item.price)}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 text-cream/75">{item.text}</p>
                  <div className="mt-4">
                    <Stepper id={homeDishId('weekend', i)} name={item.title} onAdd={openCart} tone="onDark" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {note && <p className="mt-6 text-sm text-cream/70">{note}</p>}
        </div>
      </div>
    </Section>
  )
}
