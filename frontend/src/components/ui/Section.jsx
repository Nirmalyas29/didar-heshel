import { cn } from '@/lib/cn'
import Container from './Container'

const tones = {
  cream: 'bg-surface text-ink',
  sand: 'bg-surface-alt text-ink',
  forest: 'bg-secondary text-cream [&_h1]:text-cream [&_h2]:text-cream [&_h3]:text-cream',
  terracotta: 'bg-primary text-cream [&_h1]:text-cream [&_h2]:text-cream [&_h3]:text-cream',
  cocoa: 'bg-cocoa text-cream [&_h1]:text-cream [&_h2]:text-cream [&_h3]:text-cream',
}

/** Vertical page band with a background tone and a contained inner width. */
export default function Section({ tone = 'cream', width = 'default', className, containerClassName, children, ...props }) {
  return (
    <section className={cn('py-16 sm:py-20 lg:py-28', tones[tone], className)} {...props}>
      <Container width={width} className={containerClassName}>
        {children}
      </Container>
    </section>
  )
}
