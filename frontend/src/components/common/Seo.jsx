import { SITE } from '@/config/site'

/** Per-page <title> and description. React 19 hoists these into <head> automatically. */
export default function Seo({ title, description = SITE.description }) {
  const fullTitle = title ? `${title} | ${SITE.name.en}` : `${SITE.name.en} (${SITE.name.bn})`
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
    </>
  )
}
