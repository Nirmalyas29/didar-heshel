import { Link } from 'react-router-dom'
import { Container, Logo } from '@/components/ui'
import { NAV_LINKS, SITE } from '@/config/site'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-secondary text-cream">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr]">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-5 text-cream/80">{SITE.tagline}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-sans text-sm font-medium tracking-[0.2em] text-mustard uppercase">Explore</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-cream/80 transition-colors hover:text-mustard">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <div className="border-t border-cream/15">
        <Container className="py-5 text-sm text-cream/60">
          © {CURRENT_YEAR} {SITE.name.en} ({SITE.name.bn}). All rights reserved.
        </Container>
      </div>
    </footer>
  )
}
