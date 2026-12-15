import { Seo } from '@/components/common'
import { Catering, Hero, Highlights, Order, Story, Weekend } from '@/components/home'
import { useContentVersion } from '@/lib/content'

export function Component() {
  useContentVersion()
  return (
    <>
      <Seo />
      <Hero />
      <Highlights />
      <Weekend />
      <Story />
      <Catering />
      <Order />
    </>
  )
}
