import { whatsappUrl } from '@/lib/whatsapp'
import Button from './Button'
import Icon from './Icon'

/** Button that opens WhatsApp with an optional pre-filled message. Number and default message live in config/site.js. */
export default function WhatsAppButton({ message, children = 'Order on WhatsApp', variant = 'secondary', ...props }) {
  return (
    <Button href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" variant={variant} {...props}>
      <Icon name="whatsapp" />
      {children}
    </Button>
  )
}
