import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import CartDrawer from '@/components/menu/CartDrawer'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'
import { closeCart, useCartOpen } from '@/lib/useCart'
import FaqChatbot from './FaqChatbot'
import Footer from './Footer'
import Header from './Header'
import MobileCartBar from './MobileCartBar'
import SocialRail from './SocialRail'

/** Shell shared by every public page: skip link, header, routed content, footer, floating cart bar. */
export default function MainLayout() {
  const { count } = useCart()
  const cartOpen = useCartOpen()
  const onAdmin = useLocation().pathname.startsWith(ROUTES.admin)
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
