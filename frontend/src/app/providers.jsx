import { CartProvider } from '@/features/cart/CartContext'

/** Global providers live here so main.jsx stays tiny. */
export default function AppProviders({ children }) {
  return <CartProvider>{children}</CartProvider>
}
