import { Container, Ornament } from '@/components/ui'
import { MENU } from '@/content/menu'
import MenuCard from './MenuCard'

/** Prominent band at the top of the menu: every dish flagged `weekendSpecial` in content/menu.js. */
export default function WeekendSpecials() {
  const specials = MENU.dishes.filter((d) => d.weekendSpecial)
  if (specials.length === 0) return null
  const category = (d) => MENU.categories.find((c) => c.id === d.categoryId)
  return (
    <section aria-labelledby="weekend-heading" className="bg-secondary py-16 text-cream sm:py-20">
      <Container>
        <p className="font-bengali text-2xl text-mustard-300">সপ্তাহান্তের বিশেষ</p>
        <h2 id="weekend-heading" className="mt-2 text-4xl font-semibold text-cream sm:text-5xl">Weekend specials</h2>
        <Ornament className="mt-5" />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {specials.map((dish) => (
            <li key={dish.id} className="text-ink"><MenuCard dish={dish} category={category(dish)} /></li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
