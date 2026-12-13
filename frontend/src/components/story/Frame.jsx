import { Photo } from '@/components/ui'
import { cn } from '@/lib/cn'

/** A photograph, or a placeholder captioned with the shot that is still needed. */
export default function Frame({ src, alt, prompt, caption, motif, tone, priority, className, shape }) {
  const text = src ? caption : [caption, prompt && `Photograph to be added: ${prompt}`].filter(Boolean).join('. ')
  return (
    <figure className={className}>
      <div className={cn('story-reveal overflow-hidden shadow-soft', shape)}>
        <Photo src={src} alt={alt} motif={motif} tone={tone} priority={priority} />
      </div>
      {text && <figcaption className="mt-3 text-center text-sm italic opacity-80">{text}</figcaption>}
    </figure>
  )
}
