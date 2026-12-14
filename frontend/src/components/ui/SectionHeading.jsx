import { cn } from '@/lib/cn'
import Ornament from './Ornament'

/**
 * Eyebrow + serif title + optional subtitle. The ornament divider is opt-in so
 * that sections do not all end up with the same decoration.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  as: Tag = 'h2',
  ornament = false,
  className,
}) {
  const centered = align === 'center'
  return (
    <header className={cn('max-w-2xl', centered && 'mx-auto text-center', className)}>
      {eyebrow && <p className={cn('eyebrow mb-4', centered && 'eyebrow-center')}>{eyebrow}</p>}
      <Tag className="text-[2.5rem] leading-[1.08] font-medium sm:text-5xl lg:text-[3.5rem]">{title}</Tag>
      {ornament && <Ornament className={cn('mt-6', centered && 'mx-auto')} />}
      {subtitle && <p className="mt-5 text-lg text-cocoa-400">{subtitle}</p>}
    </header>
  )
}
