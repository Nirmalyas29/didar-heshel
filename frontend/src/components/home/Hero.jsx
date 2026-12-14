import { Button, Container, Icon, LogoMark, Photo, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { SITE } from '@/config/site'
import { HOME } from '@/content/home'

const after = (ms) => ({ animationDelay: `${ms}ms` })

/** The one orchestrated moment: text rises in sequence, then the arch, its outline and the logo medallion. */
export default function Hero() {
  const { eyebrow, title, text, image } = HOME.hero
  return (
    <section className="bg-alpona relative overflow-hidden bg-surface">
      <Container className="grid items-center gap-14 py-12 sm:py-16 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-14">
        <div className="max-w-2xl">
          <p lang="bn" className="animate-fade-up flex items-center gap-4 font-bengali text-2xl text-primary">
            <span aria-hidden="true" className="h-px w-10 bg-primary/60" />
            {eyebrow}
          </p>
          <h1 className="animate-fade-up mt-5 text-[3.1rem] leading-[0.98] font-medium sm:text-7xl lg:text-[5.4rem]" style={after(120)}>
            {title}
          </h1>
          <p className="animate-fade-up mt-7 max-w-lg text-lg text-cocoa-400 sm:text-xl" style={after(240)}>{text}</p>
          <div className="animate-fade-up mt-9 flex flex-col gap-3 sm:flex-row" style={after(360)}>
            <WhatsAppButton size="lg" className="w-full sm:w-auto" />
            <Button to={ROUTES.menu} size="lg" variant="outline" className="w-full sm:w-auto">
              Explore the menu <Icon name="arrow" className="h-4 w-4" />
            </Button>
          </div>
          <p lang="bn" className="animate-fade-up mt-12 hidden items-center gap-4 font-bengali text-xl text-cocoa-300 sm:flex" style={after(480)}>
            <span aria-hidden="true" className="h-px w-10 bg-mustard" />
            {SITE.taglineBn}
          </p>
        </div>

        <div className="animate-fade-up relative mx-auto w-full max-w-sm pr-5 pb-5 sm:max-w-md lg:max-w-lg lg:justify-self-end" style={after(200)}>
          <div aria-hidden="true" className="arch-outline absolute top-5 right-0 bottom-0 left-5" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full shadow-lifted">
            <Photo src={image} alt="" priority motif="handi" tone="clay" />
          </div>
          <LogoMark
            alt="Didar Heshel — Bengali cuisine"
            className="absolute -bottom-8 -left-3 h-28 w-28 shadow-lifted ring-4 ring-surface sm:-left-10 sm:h-36 sm:w-36"
          />
        </div>
      </Container>
    </section>
  )
}
