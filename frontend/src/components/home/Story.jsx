import { Photo, Section, SectionHeading } from '@/components/ui'
import { HOME } from '@/content/home'

export default function Story() {
  const { title, image, paragraphs } = HOME.story
  return (
    <Section tone="sand">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-card shadow-soft lg:mx-0">
          <Photo src={image} alt="" motif="leaf" tone="forest" />
        </div>
        <div>
          <SectionHeading align="left" title={title} />
          <div className="mt-6 max-w-prose space-y-4 text-lg">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      </div>
    </Section>
  )
}
