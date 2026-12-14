import { Button, Icon, LogoMark, Section, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'

export default function Order() {
  const { title, text } = HOME.order
  return (
    <Section width="narrow" className="reveal text-center">
      <LogoMark className="mx-auto h-24 w-24 shadow-soft" />
      <h2 className="mt-8 text-[2.5rem] leading-[1.06] font-medium sm:text-5xl lg:text-[3.5rem]">{title}</h2>
      <p className="mx-auto mt-4 max-w-md text-lg text-cocoa-400">{text}</p>
      <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
        <WhatsAppButton size="lg" className="w-full sm:w-auto" />
        <Button to={ROUTES.menu} size="lg" variant="outline" className="w-full sm:w-auto">
          Browse the menu <Icon name="arrow" className="h-4 w-4" />
        </Button>
      </div>
    </Section>
  )
}
