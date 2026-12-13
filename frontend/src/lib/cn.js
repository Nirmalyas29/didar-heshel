import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Join conditional class names and resolve Tailwind conflicts (last one wins). */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
