import { cn } from '@/lib/cn'
import Ornament from './Ornament'

/** Eyebrow + serif title + optional subtitle, with the ornament divider. */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as: Tag = 'h2',
  ornament = true,
  className,
}) {
  const centered = align === 'center'
  return (
    <header className={cn('max-w-2xl', centered && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className="mb-3 text-sm font-medium tracking-[0.2em] text-primary uppercase">{eyebrow}</p>
      )}
      <Tag className="text-4xl font-semibold sm:text-5xl">{title}</Tag>
      {ornament && <Ornament className={cn('mt-5', centered && 'mx-auto')} />}
      {subtitle && <p className="mt-5 text-lg text-cocoa-400">{subtitle}</p>}
    </header>
  )
}
