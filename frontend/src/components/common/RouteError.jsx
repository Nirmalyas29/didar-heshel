import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button, Section, SectionHeading } from '@/components/ui'
import { ROUTES } from '@/constants/routes'

/** Router-level error boundary (render errors, failed lazy loads, thrown responses). */
export default function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  return (
    <Section className="min-h-screen">
      <SectionHeading
        as="h1"
        eyebrow={notFound ? '404' : 'Something went wrong'}
        title={notFound ? 'Page not found' : 'We hit an unexpected problem'}
        subtitle="Please try again, or head back to the home page."
      />
      <div className="mt-8 flex justify-center">
        <Button to={ROUTES.home}>Back to home</Button>
      </div>
    </Section>
  )
}
