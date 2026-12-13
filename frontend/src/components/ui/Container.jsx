import { cn } from '@/lib/cn'

const widths = {
  narrow: 'max-w-3xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
}

/** Centres content and applies the site's responsive gutters. */
export default function Container({ as: Tag = 'div', width = 'default', className, ...props }) {
  return <Tag className={cn('mx-auto w-full px-5 sm:px-8 lg:px-10', widths[width], className)} {...props} />
}
