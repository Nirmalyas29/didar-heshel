import { Button, Container, LogoMark, Photo, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'

const after = (ms) => ({ animationDelay: `${ms}ms` })

/** The one orchestrated moment: text rises in sequence, then the arch and logo medallion. */
export default function Hero() {
  const { eyebrow, title, text, image } = HOME.hero
  return (
    <section className="bg-alpona relative overflow-hidden bg-surface">
      <Container className="grid items-center gap-16 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="max-w-xl">
          <p className="animate-fade-up font-bengali text-2xl text-primary">{eyebrow}</p>
          <h1 className="animate-fade-up mt-3 text-5xl leading-[1.05] font-semibold sm:text-6xl lg:text-7xl" style={after(120)}>
            {title}
          </h1>
          <p className="animate-fade-up mt-6 text-lg text-cocoa-400 sm:text-xl" style={after(240)}>{text}</p>
          <div className="animate-fade-up mt-9 flex flex-wrap gap-3" style={after(360)}>
            <WhatsAppButton size="lg" />
            <Button to={ROUTES.menu} size="lg" variant="outline">Explore the menu</Button>
          </div>
        </div>

        <div className="animate-fade-up relative mx-auto w-full max-w-sm sm:max-w-md lg:justify-self-end" style={after(200)}>
          <div className="aspect-[4/5] overflow-hidden rounded-t-full shadow-lifted">
            <Photo src={image} alt="" priority motif="handi" tone="clay" />
          </div>
          <LogoMark
            alt="Didar Heshel — Bengali cuisine"
            className="absolute -bottom-8 -left-2 h-32 w-32 shadow-lifted ring-4 ring-surface sm:-left-10 sm:h-40 sm:w-40"
          />
        </div>
      </Container>
    </section>
  )
}
