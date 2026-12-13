import { useMemo, useState } from 'react'
import { Seo } from '@/components/common'
import { MenuCard, MenuToolbar, WeekendSpecials } from '@/components/menu'
import { Button, Container, Section, SectionHeading, WhatsAppButton } from '@/components/ui'
import { MENU } from '@/content/menu'
import { filterDishes } from '@/lib/menu'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'

export function Component() {
  const { count } = useCart()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const dishes = useMemo(() => filterDishes(MENU, { query, category }), [query, category])
  const groups = MENU.categories
    .map((c) => ({ category: c, items: dishes.filter((d) => d.categoryId === c.id) }))
    .filter((g) => g.items.length > 0)
  const filtering = query.trim() !== '' || category !== 'all'
  const reset = () => { setQuery(''); setCategory('all') }

  return (
    <>
      <Seo title="Menu" description="Browse the Didar Heshel menu of traditional Bengali home-cooked food." />
      <section className="bg-alpona bg-surface py-10 sm:py-14">
        <Container className="max-w-3xl text-center">
          <p className="animate-fade-up font-bengali text-2xl text-primary">আমাদের মেনু</p>
          <h1 className="animate-fade-up mt-2 text-5xl font-semibold sm:text-6xl" style={{ animationDelay: '120ms' }}>Our Menu</h1>
          {MENU.meta.isSample && (
            <p className="mx-auto mt-6 max-w-xl rounded-2xl border border-mustard/60 bg-cream-light px-5 py-3 text-sm text-cocoa-400">
              Sample menu: dishes, descriptions, prices and availability are placeholders until the final menu is added.
            </p>
          )}
        </Container>
      </section>

      <MenuToolbar categories={MENU.categories} query={query} onQuery={setQuery} category={category} onCategory={setCategory} count={dishes.length} />
      {!filtering && <WeekendSpecials />}

      <Section className="py-12 sm:py-14 lg:py-16">
        {groups.length === 0 ? (
          <div className="text-center">
            <SectionHeading as="h2" title="No dishes found" subtitle="Try a different word, or clear the filters." />
            <Button className="mt-8" variant="outline" onClick={reset}>Clear filters</Button>
          </div>
        ) : (
          <div className="space-y-12 lg:space-y-14">
            {groups.map(({ category: c, items }) => (
              <section key={c.id} aria-labelledby={`cat-${c.id}`} className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
                <h2 id={`cat-${c.id}`} className="flex flex-wrap items-baseline gap-x-4 text-3xl font-semibold sm:text-4xl lg:flex-col lg:items-start lg:gap-y-1 lg:self-start">
                  {c.name}
                  <span className="font-bengali text-2xl font-normal text-primary">{c.nameBn}</span>
                </h2>
                <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-0">
                  {items.map((dish) => <li key={dish.id}><MenuCard dish={dish} category={c} /></li>)}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Section>

      <Section tone="sand" className="py-14 text-center sm:py-16 lg:py-20">
        <h2 className="text-3xl font-semibold sm:text-4xl">Questions about a dish?</h2>
        <p className="mt-3 text-lg text-cocoa-400">Message us on WhatsApp.</p>
        <WhatsAppButton size="lg" className="mt-6" />
      </Section>

      {count > 0 && (
        <div className="sticky bottom-4 z-30 flex justify-center px-4">
          <Button to={ROUTES.cart} size="lg" className="shadow-lifted">Review order ({count})</Button>
        </div>
      )}
    </>
  )
}
