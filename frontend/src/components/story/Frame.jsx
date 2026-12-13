import { cn } from '@/lib/cn'

/** A photograph, or an elegant labelled space until one is added in content/story.js. */
export default function Frame({ src, alt, label, hint, priority, className, shape }) {
  return (
    <div className={cn('story-reveal overflow-hidden shadow-soft', shape, className)}>
      {src ? (
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-cover" />
      ) : (
        <div role="img" aria-label={`Photo to be added: ${label}`} className="bg-alpona flex h-full w-full items-center justify-center bg-cream-deep p-4 text-center text-cocoa">
          <div className="flex flex-col items-center gap-2">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-8 w-8 text-primary" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M3 8h4l1.5-2.5h7L17 8h4v11H3z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            <p className="font-display text-2xl leading-tight font-semibold">{label}</p>
            <p className="max-w-56 text-sm leading-snug">{hint}</p>
          </div>
        </div>
      )}
    </div>
  )
}
