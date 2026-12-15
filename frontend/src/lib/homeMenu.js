import { HOME } from '../content/home.js'
import { MENU } from '../content/menu.js'

/*
 * Dishes shown on the home page are ordered from the same cart as the menu page.
 * They get stable ids under a namespace menu ids cannot use (`home:`), and the
 * order API prices them from the saved home content at checkout time.
 */
export const homeDishId = (group, index) => `home:${group}:${index + 1}`

export function homeDishes(home = HOME) {
  const highlights = (home.highlights?.items ?? []).map((item, i) => ({
    id: homeDishId('highlight', i),
    categoryId: 'home-highlights',
    nameEn: item.title || 'Dish',
    nameBn: '',
    description: item.text || '',
    price: typeof item.price === 'number' ? item.price : null,
    availability: 'available',
    image: item.image || null,
    weekendSpecial: false,
    sample: false,
    homeOnly: true,
  }))

  const weekend = (home.weekend?.items ?? []).map((item, i) => ({
    id: homeDishId('weekend', i),
    categoryId: 'home-weekend',
    nameEn: item.title || 'Dish',
    nameBn: '',
    description: item.text || '',
    price: typeof item.price === 'number' ? item.price : null,
    availability: 'available',
    image: item.image || null,
    weekendSpecial: false,
    sample: false,
    homeOnly: true,
  }))

  return [...highlights, ...weekend]
}

/** The menu dishes plus the dishes shown on the home page. */
export function orderableMenu(menu = MENU, home = HOME) {
  return { ...menu, dishes: [...(menu.dishes ?? []), ...homeDishes(home)] }
}
