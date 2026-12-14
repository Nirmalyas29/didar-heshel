import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'

const chip = 'h-11 shrink-0 rounded-[0.25rem] border px-4 text-sm font-medium transition-colors duration-200 sm:h-10'

/** Search field + category chips. Controlled by the page. */
export default function MenuToolbar({ categories, query, onQuery, category, onCategory, count }) {
  const options = [{ id: 'all', name: 'All' }, ...categories]
  return (
    <div className="sticky top-18 z-30 border-b border-mustard/40 bg-surface/95 backdrop-blur">
      <div className="mx-auto w-full max-w-7xl space-y-2 px-5 py-2.5 sm:space-y-3 sm:px-8 sm:py-4 lg:px-10">
        <div className="flex items-center gap-4">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="menu-search" className="sr-only">Search the menu</label>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-cocoa-400" />
            <input
              id="menu-search"
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Search dishes in English or Bengali"
              className="h-11 w-full rounded-[0.25rem] border border-mustard/60 bg-cream-light pr-11 pl-12 text-base transition-colors placeholder:text-cocoa-400/80 focus:border-primary [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => onQuery('')} className="absolute top-1/2 right-1 grid h-9 w-9 -translate-y-1/2 place-items-center text-cocoa-400 hover:text-primary">
                <Icon name="close" className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="sr-only text-sm whitespace-nowrap text-cocoa-400 sm:not-sr-only" role="status">{count === 1 ? '1 dish' : `${count} dishes`}</p>
        </div>
        <div role="group" aria-label="Filter by category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={category === o.id}
              onClick={() => onCategory(o.id)}
              className={cn(chip, category === o.id ? 'border-primary bg-primary text-cream' : 'border-mustard/50 text-ink hover:border-primary hover:text-primary')}
            >
              {o.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
