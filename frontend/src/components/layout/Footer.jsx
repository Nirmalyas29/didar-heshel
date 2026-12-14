import { Link } from 'react-router-dom'
import { Container, Icon, Logo, WhatsAppButton } from '@/components/ui'
import { NAV_LINKS, SITE } from '@/config/site'
import { ROUTES } from '@/constants/routes'

const YEAR = new Date().getFullYear()
const PENDING = 'To be added'
const heading = 'text-[0.78rem] font-medium tracking-[0.22em] text-mustard uppercase'
const link = 'link-draw inline-block py-1.5 text-cream/85 hover:text-mustard'

/**
 * Site-wide footer, rendered once by MainLayout.
 * Fill in contact details and social URLs in src/config/site.js; empty values show as "To be added".
 */
export default function Footer() {
  const { phone, email, address, hours } = SITE.contact
  const details = [
    ['phone', 'Phone', phone, phone && `tel:${phone.replace(/\s/g, '')}`],
    ['mail', 'Email', email, email && `mailto:${email}`],
    ['pin', 'Address', address],
    ['clock', 'Hours', hours],
  ]
  const social = [
    ['Instagram', SITE.social.instagram],
    ['Facebook', SITE.social.facebook],
  ]

  return (
    <footer className="bg-secondary text-cream">
      <div aria-hidden="true" className="story-paar" />
      <Container className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_0.6fr_1.1fr_0.7fr] lg:gap-14 lg:py-20">
        <div className="max-w-sm sm:col-span-2 lg:col-span-1">
          <Logo tone="light" />
          <p lang="bn" className="mt-8 font-bengali text-4xl leading-tight text-mustard-300">{SITE.taglineBn}</p>
          <p className="mt-3 text-cream/80">{SITE.tagline}</p>
          <WhatsAppButton variant="accent" className="mt-7" />
        </div>

        <nav aria-label="Footer">
          <h2 className={heading}>Explore</h2>
          <ul className="mt-4">
            {[...NAV_LINKS, { label: 'Your order', to: ROUTES.cart }].map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={link}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>Get in touch</h2>
          <dl className="mt-4 space-y-3">
            {details.map(([icon, label, value, href]) => (
              <div key={label} className="flex gap-3">
                <dt className="mt-1 text-mustard/80"><Icon name={icon} className="h-[1.1rem] w-[1.1rem]" label={label} /></dt>
                <dd className="min-w-0 break-words">
                  {href ? <a href={href} className="link-draw hover:text-mustard">{value}</a> : value || <span className="text-cream/65 italic">{PENDING}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className={heading}>Follow us</h2>
          <ul className="mt-4">
            {social.map(([name, url]) => (
              <li key={name}>
                {url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className={link}>{name}</a>
                ) : (
                  <span className="inline-block py-1.5 text-cream/65">
                    {name} <span className="italic">({PENDING.toLowerCase()})</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-cream/15">
        <Container className="flex flex-col gap-1 py-5 text-sm text-cream/65 sm:flex-row sm:items-center sm:justify-between">
          <span>© {YEAR} {SITE.name.en} ({SITE.name.bn}). All rights reserved.</span>
          <span lang="bn" className="font-bengali text-base text-mustard/80">{SITE.taglineBn}</span>
        </Container>
      </div>
    </footer>
  )
}
