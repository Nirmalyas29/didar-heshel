import { Button, LogoMark, Section, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'

export default function Order() {
  const { title, text } = HOME.order
  return (
    <Section width="narrow" className="text-center">
      <LogoMark className="mx-auto h-28 w-28 shadow-soft" />
      <h2 className="mt-8 text-4xl font-semibold sm:text-5xl">{title}</h2>
      <p className="mt-4 text-lg text-cocoa-400">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <WhatsAppButton size="lg" />
        <Button to={ROUTES.menu} size="lg" variant="outline">Browse the menu</Button>
      </div>
    </Section>
  )
}
