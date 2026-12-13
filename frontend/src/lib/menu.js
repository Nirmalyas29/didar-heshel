import { MENU } from '@/content/menu'

/** "₹250", or null when the dish has no price yet. */
export const formatPrice = (price) => (price == null ? null : `${MENU.meta.currencySymbol}${price}`)

/** Filter by category id ('all' = every category) and a free-text query (English, Bengali, description, category). */
export function filterDishes({ dishes, categories }, { query = '', category = 'all' }) {
  const q = query.trim().toLowerCase()
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]))
  return dishes.filter((dish) => {
    if (category !== 'all' && dish.categoryId !== category) return false
    if (!q) return true
    const c = byId[dish.categoryId]
    return [dish.nameEn, dish.nameBn, dish.description, c?.name, c?.nameBn].join(' ').toLowerCase().includes(q)
  })
}
