import { useCallback, useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Container, Icon, Logo, WhatsAppButton } from '@/components/ui'
import { NAV_LINKS } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { cn } from '@/lib/cn'

const linkClass = ({ isActive }) =>
  cn(
    'relative px-4 py-2 text-[0.95rem] font-medium tracking-[0.02em] transition-colors duration-200',
    'after:absolute after:inset-x-4 after:-bottom-px after:h-0.5 after:origin-left after:bg-accent after:transition-transform after:duration-300 after:ease-out-soft',
    isActive ? 'text-primary after:scale-x-100' : 'text-ink after:scale-x-0 hover:text-primary hover:after:scale-x-100',
  )

export default function Header() {
  // The menu is "open" only for the page it was opened on, so any route change
  // (link click, back/forward, footer link) closes it without an effect.
  const { pathname } = useLocation()
  const { count } = useCart()
  const [openedOn, setOpenedOn] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const open = openedOn === pathname
  const close = useCallback(() => setOpenedOn(null), [])
  useEscapeKey(close, open)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-surface/92 backdrop-blur transition-[border-color,box-shadow] duration-300',
        scrolled || open ? 'border-mustard/40 shadow-[0_8px_24px_-18px_rgb(56_39_31/40%)]' : 'border-transparent',
      )}
    >
      <Container className="flex h-18 items-center justify-between gap-4">
        <Logo onClick={close} />

        <nav aria-label="Primary" className="hidden items-center md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <NavLink
            to={ROUTES.cart}
            aria-label={count ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}` : 'Cart, empty'}
            className={({ isActive }) =>
              cn(
                'relative inline-flex h-11 items-center gap-2 rounded-[0.25rem] px-3 text-[0.95rem] font-medium transition-colors hover:bg-cream-deep',
                isActive ? 'text-primary' : 'text-ink',
              )
            }
          >
            <Icon name="bag" className="h-[1.35rem] w-[1.35rem]" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <span
                key={count}
                aria-hidden="true"
                className="animate-pop absolute top-1 left-6 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-primary px-1 text-[0.7rem] leading-none font-semibold text-cream sm:static sm:ml-0"
              >
                {count}
              </span>
            )}
          </NavLink>
          <WhatsAppButton size="sm" className="hidden lg:inline-flex" />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[0.25rem] text-ink hover:bg-cream-deep md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenedOn(open ? null : pathname)}
          >
            <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </Container>

      {open && (
        <>
          <button type="button" aria-label="Close menu" tabIndex={-1} onClick={close} className="fixed inset-x-0 top-18 bottom-0 -z-10 cursor-default bg-cocoa/40 md:hidden" />
          <nav id="mobile-nav" aria-label="Mobile" className="animate-sheet-in border-t border-mustard/40 bg-surface md:hidden">
            <Container className="py-3">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={close}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between border-b border-mustard/25 py-4 font-display text-[1.7rem] font-medium',
                      isActive ? 'text-primary' : 'text-ink',
                    )
                  }
                >
                  {link.label}
                  <Icon name="arrow" className="h-5 w-5 text-mustard-dark" />
                </NavLink>
              ))}
              <WhatsAppButton onClick={close} size="lg" className="mt-5 mb-3 w-full" />
            </Container>
          </nav>
        </>
      )}
    </header>
  )
}
