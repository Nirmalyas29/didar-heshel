import { useCart as useSharedCart } from '@/lib/useCart'

/*
 * The cart lives in one shared store (lib/useCart), so the menu cards, dish popup,
 * header badge, cart popup and order page always show the same items.
 */
export function CartProvider({ children }) {
  return children
}

// oxlint-disable-next-line react/only-export-components
export const useCart = useSharedCart
