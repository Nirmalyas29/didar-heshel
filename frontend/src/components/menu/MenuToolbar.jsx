import { cn } from '@/lib/cn'

const chip = 'h-11 sm:h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors'

/** Search field + category chips. Controlled by the page. */
export default function MenuToolbar({ categories, query, onQuery, category, onCategory, count }) {
  const options = [{ id: 'all', name: 'All' }, ...categories]
  return (
    <div className="sticky top-18 z-30 border-b border-mustard/30 bg-surface/95 backdrop-blur">
      <div className="mx-auto w-full max-w-6xl space-y-2 px-5 py-2.5 sm:space-y-3 sm:px-8 sm:py-4 lg:px-10">
        <div className="relative">
          <label htmlFor="menu-search" className="sr-only">Search the menu</label>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-cocoa-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" />
          </svg>
          <input
            id="menu-search"
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search dishes in English or Bengali"
            className="h-11 w-full sm:h-12 rounded-full border border-mustard/60 bg-cream-light pr-5 pl-12 text-base placeholder:text-cocoa-400/80"
          />
        </div>
        <div role="group" aria-label="Filter by category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={category === o.id}
              onClick={() => onCategory(o.id)}
              className={cn(chip, category === o.id ? 'border-primary bg-primary text-cream' : 'border-mustard/60 text-ink hover:bg-cream-deep')}
            >
              {o.name}
            </button>
          ))}
        </div>
        <p className="sr-only text-sm text-cocoa-400 sm:not-sr-only" role="status">{count === 1 ? '1 dish' : `${count} dishes`}</p>
      </div>
    </div>
  )
}
