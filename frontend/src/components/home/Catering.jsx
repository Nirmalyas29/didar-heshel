import { Section, WhatsAppButton } from '@/components/ui'
import { HOME } from '@/content/home'

export default function Catering() {
  const { title, text, cta, message } = HOME.catering
  return (
    <Section tone="terracotta" className="py-14 sm:py-16 lg:py-20">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-4xl font-semibold sm:text-5xl">{title}</h2>
          <p className="mt-3 text-lg text-cream/90">{text}</p>
        </div>
        <WhatsAppButton variant="accent" size="lg" message={message}>{cta}</WhatsAppButton>
      </div>
    </Section>
  )
}
