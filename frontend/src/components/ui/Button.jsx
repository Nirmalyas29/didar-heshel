import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide whitespace-nowrap ' +
  'transition-colors duration-200 focus-visible:outline-offset-4 disabled:pointer-events-none disabled:opacity-50'

const variants = {
  primary: 'bg-primary text-cream hover:bg-primary-hover',
  secondary: 'bg-secondary text-cream hover:bg-forest-dark',
  accent: 'bg-accent text-cocoa hover:bg-mustard-dark',
  outline: 'border border-primary text-primary hover:bg-primary hover:text-cream',
  ghost: 'text-ink hover:bg-cream-deep',
  outlineLight: 'border border-cream/60 text-cream hover:bg-cream hover:text-cocoa',
}

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-base',
  lg: 'h-13 px-8 text-lg',
}

/**
 * Renders a router <Link> when `to` is given, an <a> when `href` is given,
 * otherwise a <button>.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  className,
  children,
  ...props
}) {
  const classes = cn(base, variants[variant], sizes[size], className)

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
