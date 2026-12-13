import { Photo, Section, SectionHeading } from '@/components/ui'
import { HOME } from '@/content/home'
import { cn } from '@/lib/cn'

export default function Highlights() {
  const { title, text, items } = HOME.highlights
  return (
    <Section>
      <SectionHeading align="left" title={title} subtitle={text} />
      <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, i) => (
          <li key={i} className={cn(i === 1 && 'lg:mt-14')}>
            <div className="aspect-[4/5] overflow-hidden rounded-t-full">
              <Photo src={item.image} alt={item.title} motif={item.motif} tone={item.tone} />
            </div>
            <h3 className="mt-5 text-2xl font-semibold">{item.title}</h3>
            <p className="mt-2 text-cocoa-400">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
