import { Seo } from '@/components/common'
import Frame from '@/components/story/Frame'
import Pending from '@/components/story/Pending'
import { Button, Container, Ornament, Section, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { STORY } from '@/content/story'

const after = (ms) => ({ animationDelay: `${ms}ms` })
const h2 = 'text-4xl font-semibold sm:text-5xl'

export function Component() {
  const { hero, aunt, handsPhoto, meal, household, closing } = STORY

  return (
    <>
      <Seo title="Our Story" description="The home cooking and family kitchen behind Didar Heshel." />

      <section className="bg-alpona bg-surface">
        <Container className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-20 lg:py-20">
          <div className="text-center lg:text-left">
            <p lang="bn" className="animate-fade-up font-bengali text-3xl text-primary">{hero.titleBn}</p>
            <h1 className="animate-fade-up mt-3 text-6xl leading-none font-semibold sm:text-7xl lg:text-8xl" style={after(120)}>
              {hero.title}
            </h1>
            <p className="animate-fade-up mx-auto mt-7 max-w-md font-display text-2xl leading-relaxed sm:text-3xl lg:mx-0" style={after(240)}>
              {hero.lede}
            </p>
          </div>
          <Frame
            {...hero.portrait}
            caption={hero.name}
            priority
            motif="handi"
            tone="clay"
            className="mx-auto w-full max-w-lg"
            shape="aspect-[4/5] rounded-t-full"
          />
        </Container>
        <div aria-hidden="true" className="story-paar" />
      </section>

      <Section width="narrow" aria-labelledby="aunt-heading">
        <h2 id="aunt-heading" className={h2}>{aunt.title}</h2>
        <Ornament className="mt-5" />
        <p className="mt-8 font-display text-2xl leading-relaxed sm:text-3xl">{aunt.intro}</p>
        <div className="mt-8 space-y-4 text-lg">
          {aunt.fields.map((f) => <Pending key={f.prompt} {...f} />)}
        </div>
        <figure className="mt-12 border-y-4 border-double border-primary/60 py-8 text-center text-primary">
          <blockquote>
            <Pending
              text={aunt.quote && `“${aunt.quote}”`}
              prompt={aunt.quotePrompt}
              className="font-display text-2xl sm:text-3xl"
            />
          </blockquote>
          {aunt.quote && hero.name && <figcaption className="mt-3 text-base text-cocoa-400">{hero.name}</figcaption>}
        </figure>
      </Section>

      <Container>
        <Frame {...handsPhoto} motif="bowl" tone="mustard" shape="aspect-[4/3] rounded-card sm:aspect-[21/9]" />
      </Container>

      <Section aria-labelledby="meal-heading">
        <div className="lg:grid lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="meal-heading" className={h2}>{meal.title}</h2>
            <p className="mt-5 max-w-md text-lg text-cocoa-400">{meal.intro}</p>
          </div>
          <ol className="mt-10 border-l-2 border-mustard/60 lg:mt-0">
            {meal.courses.map((c) => (
              <li key={c.en} className="relative pb-10 pl-7 last:pb-0 sm:pl-10">
                <span aria-hidden="true" className="absolute top-3 -left-[7px] h-3 w-3 rotate-45 bg-primary" />
                <h3 className="flex flex-wrap items-baseline gap-x-4">
                  <span lang="bn" className="font-bengali text-3xl text-primary">{c.bn}</span>
                  <span className="text-2xl font-semibold">{c.en}</span>
                </h3>
                <p className="mt-2 text-lg">{c.about}</p>
                <Pending text={c.family} prompt={meal.familyPrompt} className="mt-3 text-cocoa-400" />
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="forest" aria-labelledby="household-heading">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="household-heading" className={h2}>{household.title}</h2>
          <Ornament className="mx-auto mt-5" />
          <p className="mt-5 text-lg text-cream/80">{household.intro}</p>
        </div>
        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {household.items.map((item) => (
            <li key={item.en} className="mx-auto w-full max-w-sm text-center">
              <Frame src={item.src} alt={item.en} motif={item.motif} tone="mustard" shape="aspect-square rounded-t-full" />
              <h3 className="mt-5">
                <span lang="bn" className="block font-bengali text-3xl text-mustard-300">{item.bn}</span>
                <span className="block text-2xl font-semibold">{item.en}</span>
              </h3>
              <p className="mt-2 text-cream/80">{item.about}</p>
              <Pending text={item.note} prompt={household.notePrompt} className="mt-4" />
            </li>
          ))}
        </ul>
      </Section>

      <Section width="narrow" tone="sand" className="text-center">
        <p lang="bn" className="font-bengali text-3xl text-primary">{closing.bn}</p>
        <h2 className={`mt-3 ${h2}`}>{closing.title}</h2>
        <p className="mt-4 text-lg text-cocoa-400">{closing.text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to={ROUTES.menu} size="lg">Explore the menu</Button>
          <WhatsAppButton size="lg" />
        </div>
      </Section>
    </>
  )
}
