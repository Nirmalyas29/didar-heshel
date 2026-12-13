import { cn } from '@/lib/cn'

/** Decorative divider — a quiet nod to alpona motifs. Inherits colour via `text-*`. */
export default function Ornament({ className }) {
  return (
    <svg
      viewBox="0 0 240 24"
      className={cn('h-5 w-48 text-mustard', className)}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 12h92M148 12h92" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M120 3l7 9-7 9-7-9z" />
      <circle cx="102" cy="12" r="2" />
      <circle cx="138" cy="12" r="2" />
    </svg>
  )
}
