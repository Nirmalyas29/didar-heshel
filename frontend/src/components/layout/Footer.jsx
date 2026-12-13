import { Link } from 'react-router-dom'
import { Container, Logo, WhatsAppButton } from '@/components/ui'
import { NAV_LINKS, SITE } from '@/config/site'

const YEAR = new Date().getFullYear()
const PENDING = 'To be added'
const heading = 'font-display text-xl font-semibold text-mustard-300'
const link = 'inline-block py-1 text-cream/80 transition-colors hover:text-mustard'

/**
 * Site-wide footer, rendered once by MainLayout.
 * Fill in contact details and social URLs in src/config/site.js; empty values show as "To be added".
 */
export default function Footer() {
  const { phone, email, address, hours } = SITE.contact
  const details = [
    ['Phone', phone, phone && `tel:${phone.replace(/\s/g, '')}`],
    ['Email', email, email && `mailto:${email}`],
    ['Address', address],
    ['Hours', hours],
  ]
  const social = [
    ['Instagram', SITE.social.instagram],
    ['Facebook', SITE.social.facebook],
  ]

  return (
    <footer className="bg-secondary text-cream">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.7fr_1.1fr_0.9fr] lg:py-14">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p lang="bn" className="mt-5 font-bengali text-2xl text-mustard-300">{SITE.taglineBn}</p>
          <p className="mt-2 text-cream/80">{SITE.tagline}</p>
          <WhatsAppButton variant="accent" className="mt-6" />
        </div>

        <nav aria-label="Footer">
          <h2 className={heading}>Explore</h2>
          <ul className="mt-3">
            {NAV_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={link}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={heading}>Get in touch</h2>
          <dl className="mt-3 space-y-2">
            {details.map(([label, value, href]) => (
              <div key={label} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3">
                <dt className="text-cream/70">{label}</dt>
                <dd className="break-words">
                  {href ? <a href={href} className="hover:text-mustard">{value}</a> : value || <span className="text-cream/70 italic">{PENDING}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className={heading}>Follow us</h2>
          <ul className="mt-3">
            {social.map(([name, url]) => (
              <li key={name}>
                {url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className={link}>{name}</a>
                ) : (
                  <span className="inline-block py-1 text-cream/70">
                    {name} <span className="italic">({PENDING.toLowerCase()})</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-cream/15">
        <Container className="py-5 text-sm text-cream/70">
          © {YEAR} {SITE.name.en} ({SITE.name.bn}). All rights reserved.
        </Container>
      </div>
    </footer>
  )
}
