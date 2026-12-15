import { Seo } from '@/components/common'
import EnquiryForm from '@/components/contact/EnquiryForm'
import { Button, Container, Icon, Section, SectionHeading, WhatsAppButton } from '@/components/ui'
import { SITE } from '@/config/site'
import { CONTACT } from '@/content/contact'
import { useContentVersion } from '@/lib/content'

export function Component() {
  useContentVersion()
  const { hero, food, catering, faqHeading, faqs } = CONTACT
  const { phone, email, address, hours } = SITE.contact
  const details = [
    ['phone', 'Phone', phone, phone && `tel:${phone.replace(/\s/g, '')}`],
    ['mail', 'Email', email, email && `mailto:${email}`],
    ['pin', 'Address', address],
    ['clock', 'Hours', hours],
  ]
  // Drawn only from what the page already says: nothing is booked until agreed with the family.
  const steps = [
    'Send the date, occasion, guests and place.',
    'We reply personally to talk it through.',
    'Nothing is booked until we have agreed the details with you.',
  ]

  return (
    <>
      <Seo title="Contact & Occasion Catering" description="Food enquiries and occasion catering enquiries for Didar Hensel." />

      <section className="bg-alpona bg-surface">
        <Container className="max-w-3xl py-12 text-center sm:py-16">
          <p lang="bn" className="animate-fade-up font-bengali text-3xl text-primary">{hero.bn}</p>
          <h1 className="animate-fade-up mt-2 text-6xl font-medium sm:text-7xl" style={{ animationDelay: '120ms' }}>{hero.title}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-cocoa-400">{hero.text}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="#food" variant="outline">{food.title}</Button>
            <Button href="#catering">{catering.title} <Icon name="arrow" className="h-4 w-4" /></Button>
          </div>
        </Container>
        <div aria-hidden="true" className="story-paar" />
      </section>

      <Section id="food" tone="sand" aria-labelledby="food-heading" className="scroll-mt-18 py-14 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p lang="bn" className="eyebrow">{food.eyebrow}</p>
            <h2 id="food-heading" className="mt-4 text-[2.5rem] leading-[1.08] font-medium sm:text-5xl">{food.title}</h2>
            <p className="mt-5 max-w-md text-lg">{food.text}</p>
            <WhatsAppButton size="lg" message={food.message} className="mt-7">{food.cta}</WhatsAppButton>
          </div>
          <dl className="divide-y divide-mustard/40 rounded-card bg-cream-light px-6 py-2 shadow-soft ring-1 ring-mustard/30 sm:px-8">
            {details.map(([icon, label, value, href]) => (
              <div key={label} className="grid grid-cols-[2rem_5rem_minmax(0,1fr)] items-baseline gap-3 py-4">
                <Icon name={icon} className="translate-y-1 text-primary" />
                <dt className="font-display text-xl font-medium text-primary">{label}</dt>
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
            <p lang="bn" className="eyebrow">{catering.eyebrow}</p>
            <h2 id="catering-heading" className="mt-4 text-[2.5rem] leading-[1.08] font-medium sm:text-5xl">{catering.title}</h2>
            <p className="mt-5 text-lg">{catering.text}</p>
            <ol className="mt-7 space-y-4">
              {steps.map((t, i) => (
                <li key={t} className="flex gap-4">
                  <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-primary/60 text-sm font-semibold text-primary">{i + 1}</span>
                  <span className="text-cocoa-400">{t}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 border-l-4 border-primary pl-4 text-lg font-medium">{catering.confirm}</p>
            <p className="mt-7 text-cocoa-400">Prefer to talk first?</p>
            <WhatsAppButton variant="outline" message={catering.message} className="mt-3">Enquire on WhatsApp</WhatsAppButton>
          </div>
          {/* Styled after a Bengali invitation card: red double border on cream. */}
          <div className="min-w-0 border-4 border-double border-primary/80 bg-cream-light p-4 shadow-soft sm:p-9">
            <EnquiryForm />
          </div>
        </div>
      </Section>

      <Section tone="sand" width="narrow" aria-label="Frequently asked questions" className="py-14 sm:py-16 lg:py-20">
        <SectionHeading eyebrow={faqHeading.eyebrow} title={faqHeading.title} />
        <div className="mt-10 border-t border-mustard/60">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-mustard/60">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-[1.6rem] font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <Icon name="plus" className="h-6 w-6 text-primary transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-6 text-lg">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>
    </>
  )
}
