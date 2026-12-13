import { cn } from '@/lib/cn'

/** Shows `text` once it is written; until then, a marked placeholder saying what belongs here. */
export default function Pending({ text, prompt, className }) {
  if (text) return <p className={className}>{text}</p>
  return (
    <p className={cn('rounded-xl border border-dashed border-current/40 px-4 py-3 text-base italic opacity-80', className)}>
      To be added: {prompt}
    </p>
  )
}
