import { Seo } from '@/components/common'
import { Catering, Hero, Highlights, Order, Story, Weekend } from '@/components/home'

export function Component() {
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
