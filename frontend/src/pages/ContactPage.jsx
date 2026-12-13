import { Seo } from '@/components/common'
import EnquiryForm from '@/components/contact/EnquiryForm'
import { Button, Container, Ornament, Section, SectionHeading, WhatsAppButton } from '@/components/ui'
import { SITE } from '@/config/site'
import { CONTACT } from '@/content/contact'

export function Component() {
  const { hero, food, catering, faqs } = CONTACT
  const { phone, email, address, hours } = SITE.contact
  const details = [
    ['Phone', phone, phone && `tel:${phone.replace(/\s/g, '')}`],
    ['Email', email, email && `mailto:${email}`],
    ['Address', address],
    ['Hours', hours],
  ]

  return (
    <>
      <Seo title="Contact & Occasion Catering" description="Food enquiries and occasion catering enquiries for Didar Heshel." />

      <section className="bg-alpona bg-surface">
        <Container className="max-w-3xl py-12 text-center sm:py-16">
          <p lang="bn" className="animate-fade-up font-bengali text-3xl text-primary">{hero.bn}</p>
          <h1 className="animate-fade-up mt-2 text-5xl font-semibold sm:text-6xl" style={{ animationDelay: '120ms' }}>{hero.title}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-cocoa-400">{hero.text}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="#food" variant="outline">{food.title}</Button>
            <Button href="#catering">{catering.title}</Button>
          </div>
        </Container>
        <div aria-hidden="true" className="story-paar" />
      </section>

      <Section id="food" tone="sand" aria-labelledby="food-heading" className="scroll-mt-18 py-14 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="food-heading" className="text-4xl font-semibold sm:text-5xl">{food.title}</h2>
            <Ornament className="mt-5" />
            <p className="mt-5 max-w-md text-lg">{food.text}</p>
            <WhatsAppButton size="lg" message={food.message} className="mt-7">{food.cta}</WhatsAppButton>
          </div>
          <dl className="divide-y divide-mustard/40 rounded-card bg-cream-light px-6 py-2 shadow-soft ring-1 ring-mustard/25 sm:px-8">
            {details.map(([label, value, href]) => (
              <div key={label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-4">
                <dt className="font-display text-xl font-semibold text-primary">{label}</dt>
                <dd className="break-words">
                  {href ? <a href={href} className="underline underline-offset-4">{value}</a> : value || <span className="text-cocoa-400 italic">To be added</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="catering" aria-labelledby="catering-heading" className="scroll-mt-18">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="catering-heading" className="text-4xl font-semibold sm:text-5xl">{catering.title}</h2>
            <Ornament className="mt-5" />
            <p className="mt-5 text-lg">{catering.text}</p>
            <p className="mt-5 border-l-4 border-primary pl-4 text-lg font-medium">{catering.confirm}</p>
            <p className="mt-7 text-cocoa-400">Prefer to talk first?</p>
            <WhatsAppButton variant="outline" message={catering.message} className="mt-3">Enquire on WhatsApp</WhatsAppButton>
          </div>
          {/* Styled after a Bengali invitation card: red double border on cream. */}
          <div className="min-w-0 rounded-card border-4 border-double border-primary bg-cream-light p-4 shadow-soft sm:p-8">
            <EnquiryForm />
          </div>
        </div>
      </Section>

      <Section tone="sand" width="narrow" aria-label="Frequently asked questions" className="py-14 sm:py-16 lg:py-20">
        <SectionHeading title="Common questions" />
        <div className="mt-10 border-t border-mustard/60">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-mustard/60">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-2xl font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="text-3xl text-primary transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 text-lg">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  )
}
