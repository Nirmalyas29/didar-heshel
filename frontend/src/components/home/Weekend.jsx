import { Button, Ornament, Photo, Section, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'

export default function Weekend() {
  const { title, text, note, items } = HOME.weekend
  return (
    <Section tone="forest">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <h2 className="text-4xl font-semibold sm:text-5xl">{title}</h2>
          <Ornament className="mt-5" />
          <p className="mt-5 max-w-md text-lg text-cream/80">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppButton variant="accent" />
            <Button to={ROUTES.menu} variant="outlineLight">See the full menu</Button>
          </div>
        </div>

        <div>
          <ul className="divide-y divide-cream/15">
            {items.map((item, i) => (
              <li key={i} className="flex gap-5 py-5 first:pt-0 last:pb-0">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-28 sm:w-28">
                  <Photo src={item.image} alt={item.title} motif={item.motif} tone="mustard" />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-2xl font-semibold">{item.title}</h3>
                    {item.price && <span className="font-medium text-mustard-300">{item.price}</span>}
                  </div>
                  <p className="mt-1 text-cream/75">{item.text}</p>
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
