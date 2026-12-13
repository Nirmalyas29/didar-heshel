import { useCallback, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Button, Container, Logo } from '@/components/ui'
import { NAV_LINKS } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { cn } from '@/lib/cn'

const linkClass = ({ isActive }) =>
  cn(
    'rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors',
    isActive ? 'bg-cream-deep text-primary' : 'text-ink hover:text-primary',
  )

export default function Header() {
  // The menu is "open" only for the page it was opened on, so any route change
  // (link click, back/forward, footer link) closes it without an effect.
  const { pathname } = useLocation()
  const [openedOn, setOpenedOn] = useState(null)
  const open = openedOn === pathname
  const close = useCallback(() => setOpenedOn(null), [])
  useEscapeKey(close, open)

  return (
    <header className="sticky top-0 z-40 border-b border-mustard/30 bg-surface/90 backdrop-blur">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Logo onClick={close} />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button to={ROUTES.menu} size="sm" className="hidden sm:inline-flex">
            View Menu
          </Button>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-cream-deep md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenedOn(open ? null : pathname)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </Container>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-mustard/30 bg-surface md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} onClick={close} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
            <Button to={ROUTES.menu} onClick={close} className="mt-3">
              View Menu
            </Button>
          </Container>
        </nav>
      )}
    </header>
  )
}
