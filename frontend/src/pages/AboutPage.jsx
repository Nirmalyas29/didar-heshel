import { Seo } from '@/components/common'
import Frame from '@/components/story/Frame'
import Pending from '@/components/story/Pending'
import { Button, Container, Icon, Ornament, Section, SectionHeading, WhatsAppButton } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { STORY } from '@/content/story'
import { useContentVersion } from '@/lib/content'

const after = (ms) => ({ animationDelay: `${ms}ms` })
const h2 = 'text-[2.5rem] leading-[1.08] font-medium sm:text-5xl lg:text-[3.5rem]'

export function Component() {
  useContentVersion()
  const { name, hero, hands, traditions, recipes, philosophy, message, meal, closing } = STORY
  const herName = name ?? 'Her name, to be added'

  return (
    <>
      <Seo title="Our Story" description="Meet the woman behind the Didar Hensel kitchen." />

      {/* Portrait */}
      <section className="bg-alpona bg-surface">
        <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-20">
          <div className="text-center lg:text-left">
            <p lang="bn" className="animate-fade-up font-bengali text-2xl text-primary sm:text-3xl">{hero.titleBn}</p>
            <h1 className="animate-fade-up mt-4 text-[3rem] leading-[1.02] font-medium sm:text-7xl lg:text-[5rem]" style={after(120)}>
              {hero.title}
            </h1>
            <p className="animate-fade-up mx-auto mt-7 max-w-lg font-display text-2xl leading-snug text-cocoa-400 italic sm:text-[1.9rem] lg:mx-0" style={after(240)}>
              {hero.lede}
            </p>
            <Pending text={hero.intro} prompt={hero.introPrompt} className="mx-auto mt-6 max-w-lg lg:mx-0" />
          </div>
          <figure className="mx-auto w-full max-w-md lg:max-w-lg">
            <div className="relative pr-5 pb-5">
              <div aria-hidden="true" className="arch-outline absolute top-5 right-0 bottom-0 left-5" />
              <Frame {...hero.portrait} priority shape="relative aspect-[4/5] rounded-t-full" />
            </div>
            <figcaption className="mt-8 text-center font-display text-2xl font-medium">{herName}</figcaption>
          </figure>
        </Container>
        <div aria-hidden="true" className="story-paar" />
      </section>

      {/* Hands */}
      <Section tone="sand" aria-label={hands.title}>
        <SectionHeading eyebrow={hands.eyebrow} title={hands.title} subtitle={hands.intro} />
        <Pending text={hands.text} prompt={hands.prompt} className="mx-auto mt-6 max-w-2xl text-center" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1fr] lg:items-center">
          {hands.photos.map((photo, i) => (
            <Frame
              key={photo.label}
              {...photo}
              shape={i === 1 ? 'aspect-[4/5] rounded-t-full order-first sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-md lg:order-none lg:col-span-1' : 'aspect-square rounded-card'}
            />
          ))}
        </div>
      </Section>

      {/* Traditions */}
      <Section tone="forest" aria-labelledby="traditions-heading">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="traditions-heading" className={h2}>{traditions.title}</h2>
          <Ornament className="mx-auto mt-5" />
          <p className="mt-5 text-lg text-cream/80">{traditions.intro}</p>
        </div>
        <ul className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8">
          {traditions.items.map((item) => (
            <li key={item.en} className="mx-auto w-full max-w-sm text-center">
              <Frame {...item.photo} shape="aspect-square rounded-t-full" />
              <h3 className="mt-5">
                <span lang="bn" className="block font-bengali text-3xl text-mustard-300">{item.bn}</span>
                <span className="block text-2xl font-medium">{item.en}</span>
              </h3>
              <p className="mt-2 text-cream/80">{item.about}</p>
              <Pending text={item.note} prompt={traditions.notePrompt} className="mt-4" />
            </li>
          ))}
        </ul>
      </Section>

      {/* Recipes */}
      <Section aria-label={recipes.title}>
        <SectionHeading eyebrow={recipes.eyebrow} title={recipes.title} subtitle={recipes.intro} />
        <ul className="mt-12 grid gap-8 lg:grid-cols-3">
          {recipes.items.map((r) => (
            <li key={r.id} className="grid content-start gap-5 rounded-card bg-cream-light p-4 shadow-soft ring-1 ring-mustard/25 sm:grid-cols-2 sm:items-center lg:grid-cols-1 lg:items-start">
              <Frame {...r.photo} shape="aspect-[4/3] rounded-2xl" />
              <div className="px-1 pb-2">
                {r.title ? <h3 className="text-2xl font-medium">{r.title}</h3> : <Pending prompt={recipes.titlePrompt} />}
                <Pending text={r.note} prompt={recipes.notePrompt} className="mt-3" />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* Philosophy */}
      <Section tone="sand" aria-labelledby="philosophy-heading">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="philosophy-heading" className={h2}>{philosophy.title}</h2>
          <Ornament className="mx-auto mt-5" />
          <blockquote className="mt-8 text-primary">
            <Pending text={philosophy.quote && `“${philosophy.quote}”`} prompt={philosophy.quotePrompt} className="font-display text-3xl leading-snug sm:text-4xl" />
          </blockquote>
        </div>
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {philosophy.questions.map((q) => (
            <li key={q.heading} className="border-t-4 border-double border-primary/60 pt-5 text-center">
              <h3 className="text-2xl font-medium">{q.heading}</h3>
              <Pending text={q.text} prompt={q.prompt} className="mt-3" />
            </li>
          ))}
        </ul>
      </Section>

      {/* Personal message */}
      <Section aria-labelledby="message-heading">
        <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Frame {...message.photo} className="mx-auto w-full max-w-sm lg:max-w-none" shape="aspect-[4/5] rounded-card" />
          <div className="rounded-card border border-mustard/60 bg-cream-light p-6 shadow-soft sm:p-10">
            <h2 id="message-heading" className={h2}>{message.title}</h2>
            <Ornament className="mt-5" />
            <div className="mt-8 space-y-4 font-display text-2xl leading-relaxed">
              {message.paragraphs
                ? message.paragraphs.map((p, i) => <p key={i}>{p}</p>)
                : <Pending prompt={message.prompt} />}
            </div>
            <p className="rule-double mt-8 pt-4 text-right font-display text-2xl font-medium text-primary italic">{herName}</p>
          </div>
        </div>
      </Section>

      {/* Supporting context */}
      <Section tone="sand" aria-labelledby="meal-heading" className="py-12 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="meal-heading" className="text-3xl font-medium sm:text-4xl">{meal.title}</h2>
          <p className="mt-4 text-cocoa-400">{meal.intro}</p>
        </div>
        <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {meal.courses.map((c) => (
            <li key={c.en} className="border-l-2 border-mustard/60 pl-4">
              <h3 className="flex flex-wrap items-baseline gap-x-3">
                <span lang="bn" className="font-bengali text-2xl text-primary">{c.bn}</span>
                <span className="text-xl font-medium">{c.en}</span>
              </h3>
              <p className="mt-1 text-base">{c.about}</p>
              {c.family && <p className="mt-2 text-primary">{c.family}</p>}
            </li>
          ))}
        </ol>
      </Section>

      {/* Invitation */}
      <Section width="narrow" tone="terracotta" className="text-center">
        <p lang="bn" className="font-bengali text-3xl text-mustard-100">{closing.bn}</p>
        <h2 className={`mt-3 ${h2}`}>{closing.title}</h2>
        <p className="mt-4 text-lg text-cream/90">{closing.text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to={ROUTES.menu} size="lg" variant="accent">Explore the menu <Icon name="arrow" className="h-4 w-4" /></Button>
          <WhatsAppButton size="lg" variant="outlineLight" />
        </div>
      </Section>
    </>
  )
}
