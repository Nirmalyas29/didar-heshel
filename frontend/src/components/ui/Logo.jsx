import { Link } from 'react-router-dom'
import { SITE } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/cn'

/** Brand mark: a steaming handi inside a terracotta medallion. */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={cn('h-10 w-10 shrink-0', className)} aria-hidden="true">
      <circle cx="24" cy="24" r="23" className="fill-terracotta" />
      <circle cx="24" cy="24" r="20.5" className="fill-none stroke-mustard" strokeWidth="1" />
      <path d="M13 28c0-4 5-6 11-6s11 2 11 6c0 6-5 11-11 11S13 34 13 28Z" className="fill-cream" />
      <rect x="19" y="19.5" width="10" height="3.5" rx="1.75" className="fill-cream" />
      <path
        d="M20 17c-2-2 2-3 0-6M24 17c-2-2 2-3 0-7M28 17c-2-2 2-3 0-6"
        className="fill-none stroke-mustard"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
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
            'mt-1 font-display text-xs font-semibold tracking-[0.28em] uppercase',
            tone === 'light' ? 'text-mustard' : 'text-primary',
          )}
        >
          {SITE.name.en}
        </span>
      </span>
    </Link>
  )
}
