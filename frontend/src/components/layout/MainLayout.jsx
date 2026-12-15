import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import FeedbackPanel from '@/components/feedback/FeedbackPanel'
import CartDrawer from '@/components/menu/CartDrawer'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'
import { loadContent } from '@/lib/content'
import { closeCart, useCartOpen } from '@/lib/useCart'
import FaqChatbot from './FaqChatbot'
import Footer from './Footer'
import Header from './Header'
import MobileCartBar from './MobileCartBar'
import SocialRail from './SocialRail'

/** Shell shared by every public page: skip link, header, routed content, feedback, footer, floating cart bar. */
export default function MainLayout() {
  const { count } = useCart()
  const cartOpen = useCartOpen()
  const onAdmin = useLocation().pathname.startsWith(ROUTES.admin)

  // If an admin saves in another tab, refresh when the visitor comes back to this one.
  useEffect(() => {
    const refresh = () => { if (!document.hidden) loadContent({ timeoutMs: 4000 }) }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return (
    <div className={`flex min-h-screen flex-col ${count > 0 ? 'pb-20' : ''}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[0.25rem] focus:bg-primary focus:px-5 focus:py-2 focus:text-cream"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      {!onAdmin && <FeedbackPanel />}
      <Footer />
      <MobileCartBar />
      {cartOpen && <CartDrawer onClose={closeCart} />}
      {!onAdmin && (
        <>
          <SocialRail />
          <FaqChatbot raised={count > 0} />
        </>
      )}
      <ScrollRestoration />
    </div>
  )
}
