import { Outlet, ScrollRestoration } from 'react-router-dom'
import { useCart } from '@/features/cart/CartContext'
import Footer from './Footer'
import Header from './Header'
import MobileCartBar from './MobileCartBar'

/** Shell shared by every public page: skip link, header, routed content, footer, floating cart bar. */
export default function MainLayout() {
  const { count } = useCart()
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
      <ScrollRestoration />
    </div>
  )
}
