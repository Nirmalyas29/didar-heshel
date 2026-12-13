import { Link } from 'react-router-dom'
import badge from '@/assets/brand/dh-logo.webp'
import { SITE } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'

/** The Didar Heshel logo as a circular badge (the logo's own background colour fills the circle). */
export function LogoMark({ className, alt = '' }) {
  return (
    <span className={cn('inline-flex h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#f7d898] ring-1 ring-mustard/60', className)}>
      <img src={badge} alt={alt} width="720" height="720" className="h-full w-full scale-95 object-cover" />
    </span>
  )
}

/** Mark + bilingual wordmark, linking home. Use `tone="light"` on dark backgrounds. */
export default function Logo({ tone = 'dark', className, onClick }) {
  return (
    <Link
      to={ROUTES.home}
      onClick={onClick}
      aria-label={`${SITE.name.en} — home`}
      className={cn('inline-flex items-center gap-3', className)}
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={cn('font-bengali text-xl', tone === 'light' ? 'text-cream' : 'text-cocoa')}>
          {SITE.name.bn}
        </span>
        <span
          className={cn(
            'mt-1 font-display text-xs font-semibold tracking-[0.12em] uppercase sm:tracking-[0.28em]',
            tone === 'light' ? 'text-mustard' : 'text-primary',
          )}
        >
          {SITE.name.en}
        </span>
      </span>
    </Link>
  )
}
