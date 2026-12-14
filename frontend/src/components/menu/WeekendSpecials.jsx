import { Container } from '@/components/ui'
import { MENU } from '@/content/menu'
import MenuCard from './MenuCard'

/** Band at the top of the menu: every dish flagged `weekendSpecial` in content/menu.js. Swipeable on phones. */
export default function WeekendSpecials() {
  const specials = MENU.dishes.filter((d) => d.weekendSpecial)
  if (specials.length === 0) return null
  const category = (d) => MENU.categories.find((c) => c.id === d.categoryId)
  return (
    <section aria-labelledby="weekend-heading" className="bg-secondary py-14 text-cream sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <p lang="bn" className="font-bengali text-2xl text-mustard-300">{MENU.meta.weekendEyebrow}</p>
            <h2 id="weekend-heading" className="mt-1 text-4xl font-medium text-cream sm:text-5xl">Weekend specials</h2>
          </div>
          <p className="text-sm text-cream/70 sm:hidden">Swipe to see all →</p>
        </div>
        <ul className="-mx-5 mt-9 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {specials.map((dish) => (
            <li key={dish.id} className="w-[82%] shrink-0 snap-center text-ink sm:w-auto"><MenuCard dish={dish} category={category(dish)} /></li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
