import { SITE } from '@/config/site'

/** wa.me link for the number in config/site.js. With no number set it opens WhatsApp's contact picker. */
export function whatsappUrl(message = SITE.contact.whatsappMessage) {
  const number = (SITE.contact.whatsappNumber || '').replace(/\D/g, '')
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
