import { useCallback, useEffect, useRef, useState } from 'react'
import { Container, Icon } from '@/components/ui'
import { FEEDBACK } from '@/content/feedback'
import { useContentVersion } from '@/lib/content'
import { ratingSummary, visibleFeedback } from '@/lib/feedback'

/*
 * Guest feedback band, placed just above the footer.
 * Left: the overall rating (e.g. 4.8 / 5). Right: a swipeable row of guest comments — touch swipe, trackpad,
 * arrow keys and the Previous / Next buttons all work (CSS scroll-snap; no library). Renders nothing until
 * the admin has added feedback (Admin → Guest feedback).
 */
function Star({ fill }) {
  const percent = Math.max(0, Math.min(1, fill)) * 100
  return (
    <span className="relative inline-block h-5 w-5 shrink-0">
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-mustard" style={{ opacity: 0.25 }} fill="currentColor" aria-hidden="true">
        <path d="m12 2.8 2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 16.7l-5.6 3.3 1.3-6.3L2.9 9.4l6.4-.7L12 2.8Z" />
      </svg>
      {percent > 0 && (
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${percent}%` }}>
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-mustard" fill="currentColor" aria-hidden="true">
            <path d="m12 2.8 2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 16.7l-5.6 3.3 1.3-6.3L2.9 9.4l6.4-.7L12 2.8Z" />
          </svg>
        </span>
      )}
    </span>
  )
}

/** Stars filled to `value` out of 5, including fractions (4.8 fills 96%). */
function Stars({ value }) {
  const rating = Math.max(0, Math.min(5, value))
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex items-center">
      {[0, 1, 2, 3, 4].map((i) => <Star key={i} fill={rating - i} />)}
    </span>
  )
}

export default function FeedbackPanel() {
  useContentVersion()
  const items = visibleFeedback(FEEDBACK)
  const { overall, count } = ratingSummary(FEEDBACK)
  const track = useRef(null)
  const [edge, setEdge] = useState({ prev: false, next: false })

  const update = useCallback(() => {
    const el = track.current
    if (el) setEdge({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [update, items.length])

  if (!items.length) return null

  function slide(direction) {
    const el = track.current
    const card = el.firstElementChild
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth // 24 = gap-6
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direction * step, behavior: calm ? 'auto' : 'smooth' })
  }

  const arrow = 'flex h-11 w-11 items-center justify-center rounded-full bg-surface ring-1 ring-mustard/60 transition hover:bg-mustard/15 disabled:opacity-40 disabled:hover:bg-surface'

  return (
    <section aria-labelledby="feedback-title" className="bg-alpona bg-surface py-14 sm:py-16 lg:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-14">
        <div>
          {FEEDBACK.heading.eyebrow && <p lang="bn" className="font-bengali text-2xl text-primary">{FEEDBACK.heading.eyebrow}</p>}
          <h2 id="feedback-title" className="mt-1 text-3xl font-medium sm:text-4xl">{FEEDBACK.heading.title}</h2>
          {overall != null && (
            <div className="mt-6">
              <p aria-label={`Rated ${overall} out of 5`}>
                <span className="text-7xl font-medium leading-none">{overall.toFixed(1)}</span>
                <span className="ml-1 text-2xl text-cocoa-400">/5</span>
              </p>
              <div className="mt-3"><Stars value={overall} /></div>
              {count > 0 && <p className="mt-2 text-cocoa-400">Based on {count.toLocaleString('en-IN')} review{count === 1 ? '' : 's'}</p>}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <ul
            ref={track}
            onScroll={update}
            tabIndex={0}
            aria-label="Guest feedback, scroll sideways for more"
            className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item) => (
              <li key={item.id} className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-0.75rem)]">
                <figure className="flex h-full flex-col gap-4 rounded-card bg-surface p-6 shadow-soft ring-1 ring-mustard/40">
                  <Stars value={item.rating} />
                  <blockquote className="flex-1 whitespace-pre-line text-cocoa-400">“{item.text}”</blockquote>
                  <figcaption>
                    <span className="block font-medium">{item.name}</span>
                    {item.place && <span className="block text-sm text-cocoa-400">{item.place}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          {(edge.prev || edge.next) && (
            <div className="mt-5 flex justify-end gap-3">
              <button type="button" onClick={() => slide(-1)} disabled={!edge.prev} aria-label="Previous feedback" className={arrow}><Icon name="arrow" className="rotate-180" /></button>
              <button type="button" onClick={() => slide(1)} disabled={!edge.next} aria-label="Next feedback" className={arrow}><Icon name="arrow" /></button>
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}
