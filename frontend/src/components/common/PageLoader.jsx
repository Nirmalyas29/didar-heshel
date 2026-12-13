/** Minimal full-area spinner shown while a lazy route chunk loads. */
export default function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-mustard-200 border-t-primary" />
      <span className="sr-only">Loading…</span>
    </div>
  )
}
