import { cn } from '@/lib/cn'

/** Shows `text` once it is written; until then, a quiet marked slot saying what belongs here. */
export default function Pending({ text, prompt, className }) {
  if (text) return <p className={className}>{text}</p>
  return (
    <p className={cn('border-l-2 border-current/35 py-1 pl-4 text-left text-base italic opacity-75', className)}>
      <span className="mr-2 text-[0.7rem] font-medium tracking-[0.18em] uppercase not-italic">To be added</span>
      {prompt}
    </p>
  )
}
