import { useMemo, useState } from 'react'
import { Seo } from '@/components/common'
import { FeedbackPanel } from '@/components/feedback'
import { CartButton, CartDrawer, DishModal, MenuCard, MenuDownload, MenuToolbar, WeekendSpecials } from '@/components/menu'
import { Button, Container, Section, SectionHeading, WhatsAppButton } from '@/components/ui'
import { MENU } from '@/content/menu'
import { filterDishes } from '@/lib/menu'

export function Component() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [selected, setSelected] = useState(null) // { dish, category } shown in the popup
  const [cartOpen, setCartOpen] = useState(false)
  const dishes = useMemo(() => filterDishes(MENU, { query, category }), [query, category])
  const groups = MENU.categories
    .map((c) => ({ category: c, items: dishes.filter((d) => d.categoryId === c.id) }))
    .filter((g) => g.items.length > 0)
  const filtering = query.trim() !== '' || category !== 'all'
  const reset = () => { setQuery(''); setCategory('all') }

  return (
    <>
      <Seo title="Menu" description="Browse the Didar Heshel menu of traditional Bengali home-cooked food." />
      <section className="bg-alpona bg-surface py-12 sm:py-16">
        <Container className={MENU.hero?.image ? 'grid items-center gap-8 lg:grid-cols-2 lg:gap-12' : 'max-w-3xl text-center'}>
          <div>
            <p lang="bn" className="animate-fade-up font-bengali text-2xl text-primary">{MENU.meta.eyebrow}</p>
            <h1 className="animate-fade-up mt-2 text-6xl font-medium sm:text-7xl" style={{ animationDelay: '120ms' }}>Our Menu</h1>
            <MenuDownload center={!MENU.hero?.image} />
          </div>
          {MENU.hero?.image && (
            <div className="mx-auto aspect-[4/3] w-full max-w-2xl overflow-hidden rounded-card shadow-soft ring-1 ring-mustard/40">
              <img src={MENU.hero.image} alt={MENU.hero.alt || ''} className="h-full w-full object-cover" fetchPriority="high" />
            </div>
          )}
        </Container>
      </section>

      <MenuToolbar categories={MENU.categories} query={query} onQuery={setQuery} category={category} onCategory={setCategory} count={dishes.length} />
      {!filtering && <WeekendSpecials />}

      <Section className="py-12 sm:py-14 lg:py-20">
        {groups.length === 0 ? (
          <div className="text-center">
            <SectionHeading as="h2" title="No dishes found" subtitle="Try a different word, or clear the filters." />
            <Button className="mt-8" variant="outline" onClick={reset}>Clear filters</Button>
          </div>
        ) : (
          <div className="space-y-16 lg:space-y-20">
            {groups.map(({ category: c, items }) => (
              <section key={c.id} aria-labelledby={`cat-${c.id}`} className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
                <h2 id={`cat-${c.id}`} className="flex flex-wrap items-baseline gap-x-4 border-b border-mustard/50 pb-3 text-3xl font-medium sm:text-4xl lg:sticky lg:top-56 lg:flex-col lg:items-start lg:gap-y-1 lg:self-start lg:border-b-0 lg:border-l-2 lg:border-primary lg:pb-0 lg:pl-5">
                  {c.name}
                  <span lang="bn" className="font-bengali text-2xl font-normal text-primary">{c.nameBn}</span>
                </h2>
                <ul className="mt-7 grid gap-6 sm:grid-cols-2 xl:grid-cols-3 lg:mt-0">
                  {items.map((dish) => (
                    <li key={dish.id} className="group relative">
                      <MenuCard dish={dish} category={c} />
                      {/* Covers the whole card: one click / Enter opens the dish popup. */}
                      <button
                        type="button"
                        onClick={() => setSelected({ dish, category: c })}
                        aria-haspopup="dialog"
                        aria-label={`View ${dish.nameEn}`}
                        className="absolute inset-0 z-10 cursor-pointer rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Section>

      <Section tone="sand" width="narrow" className="py-14 text-center sm:py-16 lg:py-20">
        <h2 className="text-3xl font-medium sm:text-4xl">Questions about a dish?</h2>
        <p className="mt-3 text-lg text-cocoa-400">Message us on WhatsApp.</p>
        <WhatsAppButton size="lg" className="mt-7" />
      </Section>

      <FeedbackPanel />

      {selected && (
        <DishModal
          key={selected.dish.id}
          dish={selected.dish}
          category={selected.category}
          onClose={() => setSelected(null)}
          onOpenCart={() => { setSelected(null); setCartOpen(true) }}
        />
      )}
      <CartButton onClick={() => setCartOpen(true)} />
      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  )
}
