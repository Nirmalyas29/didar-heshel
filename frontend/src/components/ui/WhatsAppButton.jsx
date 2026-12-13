import { whatsappUrl } from '@/lib/whatsapp'
import Button from './Button'

/** Button that opens WhatsApp with an optional pre-filled message. Number and default message live in config/site.js. */
export default function WhatsAppButton({ message, children = 'Order on WhatsApp', variant = 'secondary', ...props }) {
  return (
    <Button href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" variant={variant} {...props}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20l1.4-4.2A8 8 0 1 1 8.4 18.8L4 20Z" />
        <path d="M9 10h6M9 13.5h4" strokeLinecap="round" />
      </svg>
      {children}
    </Button>
  )
}
