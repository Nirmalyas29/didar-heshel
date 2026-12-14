import { Button, Icon, Section, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'

/** Styled after a Bengali invitation card: a double rule inside a coloured band. */
export default function Catering() {
  const { eyebrow, title, text, cta, message } = HOME.catering
  return (
    <Section tone="terracotta" className="py-14 sm:py-16 lg:py-20">
      <div className="reveal border border-cream/40 p-2">
        <div className="flex flex-col gap-8 border border-cream/25 px-6 py-10 sm:px-12 sm:py-14 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p lang="bn" className="font-bengali text-2xl text-mustard-100">{eyebrow}</p>
            <h2 className="mt-2 text-[2.5rem] leading-[1.06] font-medium sm:text-5xl">{title}</h2>
            <p className="mt-4 text-lg text-cream/90">{text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-stretch">
            <WhatsAppButton variant="accent" size="lg" message={message}>{cta}</WhatsAppButton>
            <Button to={`${ROUTES.contact}#catering`} variant="outlineLight" size="lg">
              Use the enquiry form <Icon name="arrow" className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Section>
  )
}
