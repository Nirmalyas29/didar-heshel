import { Link } from 'react-router-dom'
import { Container, Logo, WhatsAppButton } from '@/components/ui'
import { NAV_LINKS, SITE } from '@/config/site'

const YEAR = new Date().getFullYear()

/** Contact details and social links appear only once they are filled in (src/config/site.js). */
export default function Footer() {
  const { phone, email, address, hours } = SITE.contact
  const details = [
    ['Phone', phone, phone && `tel:${phone.replace(/\s/g, '')}`],
    ['Email', email, email && `mailto:${email}`],
    ['Address', address],
    ['Hours', hours],
  ].filter(([, value]) => value)
  const social = Object.entries(SITE.social).filter(([, url]) => url)

  return (
    <footer className="bg-secondary text-cream">
      <Container className="flex flex-col gap-12 py-14 md:flex-row md:justify-between">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-5 text-cream/80">{SITE.tagline}</p>
          <WhatsAppButton variant="accent" className="mt-6" />
        </div>

        <nav aria-label="Footer">
          <h2 className="font-display text-xl text-mustard-300">Explore</h2>
          <ul className="mt-4 space-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-cream/80 transition-colors hover:text-mustard">{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        {(details.length > 0 || social.length > 0) && (
          <div>
            <h2 className="font-display text-xl text-mustard-300">Get in touch</h2>
            <dl className="mt-4 space-y-2 text-cream/80">
              {details.map(([label, value, href]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd>{href ? <a href={href} className="hover:text-mustard">{value}</a> : value}</dd>
                </div>
              ))}
            </dl>
            {social.length > 0 && (
              <ul className="mt-4 flex gap-5">
                {social.map(([name, url]) => (
                  <li key={name}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-cream/80 capitalize hover:text-mustard">{name}</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Container>

      <div className="border-t border-cream/15">
        <Container className="py-5 text-sm text-cream/70">
          © {YEAR} {SITE.name.en} ({SITE.name.bn}). All rights reserved.
        </Container>
      </div>
    </footer>
  )
}
