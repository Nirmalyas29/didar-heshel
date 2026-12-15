import Stepper from '@/components/order/Stepper'
import { Photo, Section, SectionHeading } from '@/components/ui'
import { HOME } from '@/content/home'
import { cn } from '@/lib/cn'
import { homeDishId } from '@/lib/homeMenu'
import { formatPrice } from '@/lib/menu'
import { openCart } from '@/lib/useCart'

export default function Highlights() {
  const { eyebrow, title, text, items } = HOME.highlights
  return (
    <Section className="pb-20 lg:pb-32">
      <div className="reveal grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end">
        <SectionHeading align="left" eyebrow={eyebrow} title={title} className="max-w-none" />
        <p className="max-w-md text-lg text-cocoa-400 lg:pb-2">{text}</p>
      </div>
      <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <li key={i} className={cn('group reveal flex flex-col', i === 1 && 'lg:mt-16', i === 2 && 'sm:max-lg:col-span-2 sm:max-lg:mx-auto sm:max-lg:w-1/2')}>
            <div className="img-zoom aspect-[4/5] overflow-hidden rounded-t-full">
              <Photo src={item.image} alt={item.title} motif={item.motif} tone={item.tone} />
            </div>
            <div className="mt-6 flex items-baseline gap-4">
              <span aria-hidden="true" className="font-display text-xl text-mustard-dark italic">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="text-[1.7rem] font-medium">{item.title}</h3>
            </div>
            <p className="mt-2 pl-9 text-cocoa-400">{item.text}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pl-9">
              <Stepper id={homeDishId('highlight', i)} name={item.title} onAdd={openCart} />
              {typeof item.price === 'number' && (
                <span className="font-display text-2xl font-medium text-primary">{formatPrice(item.price)}</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
