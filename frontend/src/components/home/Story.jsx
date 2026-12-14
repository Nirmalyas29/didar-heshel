import { Button, Icon, Photo, Section } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { HOME } from '@/content/home'

export default function Story() {
  const { eyebrow, title, image, paragraphs } = HOME.story
  const [lead, ...rest] = paragraphs
  return (
    <Section tone="sand">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <div className="reveal relative mx-auto w-full max-w-md pr-4 pb-4 lg:mx-0">
          <div aria-hidden="true" className="absolute top-5 right-0 bottom-0 left-5 border border-mustard" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[0.25rem] shadow-soft">
            <Photo src={image} alt="" motif="leaf" tone="forest" />
          </div>
        </div>
        <div className="reveal">
          <p lang="bn" className="eyebrow">{eyebrow}</p>
          <h2 className="mt-5 text-[2.5rem] leading-[1.06] font-medium sm:text-5xl lg:text-[3.5rem]">{title}</h2>
          {lead && <p className="mt-8 max-w-xl font-display text-2xl leading-snug text-cocoa sm:text-[1.7rem]">{lead}</p>}
          <div className="mt-5 max-w-xl space-y-4 text-lg text-cocoa-400">
            {rest.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <Button to={ROUTES.about} variant="outline" className="mt-9">
            Read our story <Icon name="arrow" className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Section>
  )
}
