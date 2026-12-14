import { cn } from '@/lib/cn'

const widths = {
  narrow: 'max-w-3xl',
  default: 'max-w-7xl',
  wide: 'max-w-[88rem]',
}

/** Centres content and applies the site's responsive gutters. */
export default function Container({ as: Tag = 'div', width = 'default', className, ...props }) {
  return <Tag className={cn('mx-auto w-full px-5 sm:px-8 lg:px-10', widths[width], className)} {...props} />
}
