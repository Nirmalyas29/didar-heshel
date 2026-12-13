import { ROUTES } from '@/constants/routes'

/** Brand + site-wide content. Edit here, not inside components. */
export const SITE = {
  name: {
    en: 'Didar Heshel',
    bn: 'দিদার হেঁশেল',
  },
  // From the logo artwork.
  taglineBn: 'দেদার খাবার',
  // Placeholder copy — replace once the brand voice is finalised.
  tagline: 'Traditional Bengali cooking, from our kitchen to your table.',
  description:
    'Didar Heshel (দিদার হেঁশেল) — a premium Bengali cloud kitchen rooted in heritage recipes.',
  // Contact details and social links. While a value is empty (''), the footer shows "To be added".
  contact: {
    whatsappNumber: '918777034716', // digits only, with country code and no "+" (e.g. 91XXXXXXXXXX)
    whatsappMessage: "Hello Didar Heshel, I'd like to place an order.",
    phone: '',
    email: '',
    address: '',
    hours: '',
  },
  social: { instagram: '', facebook: '' }, // full https:// URLs
}

/** Primary navigation, shared by the header, mobile menu and footer. */
export const NAV_LINKS = [
  { label: 'Home', to: ROUTES.home, end: true },
  { label: 'Menu', to: ROUTES.menu },
  { label: 'About', to: ROUTES.about },
  { label: 'Contact', to: ROUTES.contact },
]
