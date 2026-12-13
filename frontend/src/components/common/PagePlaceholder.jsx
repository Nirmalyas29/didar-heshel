import { Section, SectionHeading } from '@/components/ui'
import Seo from './Seo'

/**
 * Temporary stand-in used by routes whose real page hasn't been built yet.
 * Delete its usages as each page is implemented.
 */
export default function PagePlaceholder({ title, titleBn }) {
  return (
    <>
      <Seo title={title} />
      <Section className="animate-fade-up">
        <SectionHeading
          as="h1"
          eyebrow="Coming soon"
          title={
            <>
              {titleBn && <span className="block font-bengali text-primary">{titleBn}</span>}
              {title}
            </>
          }
          subtitle="This page is part of the foundation and will be built next."
        />
      </Section>
    </>
  )
}
