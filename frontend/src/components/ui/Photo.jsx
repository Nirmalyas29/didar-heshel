import { useState } from 'react'
import { cn } from '@/lib/cn'

const tones = {
  clay: 'bg-primary text-cream',
  terracotta: 'bg-terracotta-100 text-primary',
  mustard: 'bg-mustard-100 text-mustard-darker',
  forest: 'bg-forest-100 text-secondary',
}

const steam = (d, delay) => (
  <path d={d} className="animate-steam [transform-box:fill-box]" style={{ animationDelay: `${delay}ms` }} />
)

const MOTIFS = {
  handi: (
    <>
      <path d="M26 64c0-11 15-18 34-18s34 7 34 18c0 22-15 38-34 38S26 86 26 64Z" fill="currentColor" />
      <rect x="44" y="38" width="32" height="8" rx="4" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        {steam('M50 31c-5-5 5-8 0-15', 0)}
        {steam('M60 31c-5-5 5-8 0-17', 900)}
        {steam('M70 31c-5-5 5-8 0-15', 1700)}
      </g>
    </>
  ),
  bowl: (
    <>
      <path d="M20 62h80c0 22-18 38-40 38S20 84 20 62Z" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        {steam('M48 52c-5-5 5-8 0-14', 300)}
        {steam('M64 52c-5-5 5-8 0-14', 1300)}
      </g>
    </>
  ),
  leaf: (
    <>
      <path d="M24 98C22 52 56 22 98 22c2 46-26 76-74 76Z" fill="currentColor" />
      <path d="M30 92C50 66 68 50 90 32" fill="none" stroke="#fff8eb" strokeOpacity=".6" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
}

/**
 * An image slot. Give it `src` (e.g. '/images/dish.jpg' from frontend/public/images) to show a photo;
 * without `src`, or if the file fails to load, it shows a decorative placeholder so the page never looks broken.
 */
export default function Photo({ src, alt = '', motif = 'handi', tone = 'terracotta', priority = false, className }) {
  // Remember which URL failed, so a corrected URL (e.g. edited in the admin) is tried again.
  const [failed, setFailed] = useState(null)
  if (src && failed !== src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(src)}
        className={cn('h-full w-full object-cover', className)}
      />
    )
  }
  return (
    <div aria-hidden="true" className={cn('bg-alpona relative flex h-full w-full items-center justify-center', tones[tone], className)}>
      <svg viewBox="0 0 120 120" className="w-1/2 max-w-44">{MOTIFS[motif]}</svg>
      {import.meta.env.DEV && (
        <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-sm bg-cocoa/70 px-3 py-0.5 text-xs whitespace-nowrap text-cream">
          Photo placeholder
        </span>
      )}
    </div>
  )
}
