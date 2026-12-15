import { useEffect, useRef, useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { MENU } from '@/content/menu'
import { cn } from '@/lib/cn'

/*
 * "Check menu": the menu page photos uploaded in Admin → Menu → Top of the Menu page,
 * shown only inside a popup after clicking the button. Swipe / slide through the photos,
 * use the arrow buttons or dots, and close with the X icon, Escape or by tapping outside.
 */
export default function MenuViewer({ className }) {
  const photos = (MENU.hero?.photos ?? []).map((p) => p?.image).filter(Boolean)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const dialogRef = useRef(null)
  const trackRef = useRef(null)
  const count = photos.length

  useEffect(() => {
    if (!open) return
    const el = dialogRef.current
    if (el && !el.open) el.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    if (open && trackRef.current) trackRef.current.scrollLeft = 0
  }, [open])

  if (!count) return null

  function show(next) {
    setOpen(true)
    setIndex(next)
  }

  function slideTo(next) {
    const clamped = Math.max(0, Math.min(count - 1, next))
    const el = trackRef.current
    if (el) el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' })
    setIndex(clamped)
  }

  const onScroll = () => {
    const el = trackRef.current
    if (!el || !el.clientWidth) return
    const next = Math.round(el.scrollLeft / el.clientWidth)
    if (next !== index) setIndex(next)
  }

  return (
    <>
      <Button type="button" onClick={() => show(0)} className={cn('animate-fade-up', className)} style={{ animationDelay: '240ms' }}>
        <Icon name="menu" className="h-5 w-5" />
        {MENU.hero?.buttonLabel || 'Check menu'}
      </Button>

      {open && (
        <dialog
          ref={dialogRef}
          onClose={() => setOpen(false)}
          onClick={(e) => { if (e.target === dialogRef.current) dialogRef.current.close() }}
          aria-labelledby="menu-viewer-title"
          className="m-auto w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden rounded-card bg-surface p-0 shadow-lifted [color:inherit] backdrop:bg-black/75"
        >
          <div className="relative flex max-h-[94dvh] flex-col">
            <button
              type="button"
              onClick={() => dialogRef.current.close()}
              aria-label="Close menu"
              className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-surface/95 text-ink shadow-soft ring-1 ring-mustard/50 transition hover:bg-cream-deep"
            >
              <Icon name="close" className="h-6 w-6" />
            </button>

            <header className="border-b border-mustard/40 px-5 py-4 pr-16">
              <p lang="bn" className="font-bengali text-lg text-primary">{MENU.meta.eyebrow}</p>
              <h2 id="menu-viewer-title" className="text-2xl font-medium sm:text-3xl">Our Menu</h2>
            </header>

            <div className="relative bg-cream-deep">
              <div
                ref={trackRef}
                onScroll={onScroll}
                tabIndex={0}
                aria-label={`Menu photos, ${index + 1} of ${count}. Swipe or slide sideways for more.`}
                className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {photos.map((url, i) => (
                  <div key={`${url}-${i}`} className="flex min-h-[50dvh] w-full shrink-0 snap-center items-center justify-center p-3 sm:p-5">
                    <img
                      src={url}
                      alt={`${MENU.hero?.alt || 'Didar Hensel menu'} — page ${i + 1}`}
                      className="max-h-[72dvh] w-full rounded-[0.25rem] object-contain"
                    />
                  </div>
                ))}
              </div>

              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => slideTo(index - 1)}
                    disabled={index === 0}
                    aria-label="Previous menu photo"
                    className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/95 text-primary shadow-soft ring-1 ring-mustard/50 transition hover:bg-cream-deep disabled:opacity-35"
                  >
                    <Icon name="arrow" className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={() => slideTo(index + 1)}
                    disabled={index === count - 1}
                    aria-label="Next menu photo"
                    className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/95 text-primary shadow-soft ring-1 ring-mustard/50 transition hover:bg-cream-deep disabled:opacity-35"
                  >
                    <Icon name="arrow" />
                  </button>
                </>
              )}
            </div>

            <footer className="flex items-center justify-center gap-3 border-t border-mustard/40 px-5 py-3">
              <span className="text-sm font-medium text-cocoa-400" aria-live="polite">
                {index + 1} / {count}
              </span>
              {count > 1 && (
                <div className="flex items-center gap-1.5">
                  {photos.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => slideTo(i)}
                      aria-label={`Go to menu photo ${i + 1}`}
                      aria-current={i === index ? 'true' : undefined}
                      className={cn('h-2.5 rounded-full transition-all', i === index ? 'w-5 bg-primary' : 'w-2.5 bg-mustard/60 hover:bg-mustard')}
                    />
                  ))}
                </div>
              )}
            </footer>
          </div>
        </dialog>
      )}
    </>
  )
}
