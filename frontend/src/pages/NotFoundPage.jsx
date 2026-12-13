import { Seo } from '@/components/common'
import { Button, Section, SectionHeading } from '@/components/ui'
import { ROUTES } from '@/constants/routes'

export function Component() {
  return (
    <>
      <Seo title="Page not found" />
      <Section>
        <SectionHeading
          as="h1"
          eyebrow="404"
          title="Page not found"
          subtitle="The page you're looking for doesn't exist or has moved."
        />
        <div className="mt-8 flex justify-center">
          <Button to={ROUTES.home}>Back to home</Button>
        </div>
      </Section>
    </>
  )
}
