import { env } from '@/config/env'
import { CONTACT } from '@/content/contact'
import { FEEDBACK } from '@/content/feedback'
import { HOME } from '@/content/home'
import { MENU } from '@/content/menu'
import { STORY } from '@/content/story'
import { SITE } from '@/config/site'
import { mergeContent } from './contentSchema'

/*
 * Content edited in the admin panel arrives after the bundle is built, so it is
 * merged into the very objects the pages already import. Loaded once, before the
 * first render (see main.jsx), which means no component has to know about it.
 */
const TARGETS = { home: HOME, menu: MENU, story: STORY, contact: CONTACT, site: SITE, feedback: FEEDBACK }

/** Merge saved content over the built-in defaults, in place. */
export function applyContent(overrides) {
  if (!overrides || typeof overrides !== 'object') return
  for (const [key, target] of Object.entries(TARGETS)) {
    const saved = overrides[key]
    if (saved && typeof saved === 'object') Object.assign(target, mergeContent(target, saved))
  }
}

/** The saved content as the admin screens see it: defaults already merged in. */
export const currentContent = () => ({
  home: HOME,
  menu: MENU,
  story: STORY,
  contact: CONTACT,
  site: SITE,
  feedback: FEEDBACK,
})

/**
 * Fetch saved content and apply it. Never throws: if the API is slow or down the
 * site renders the content that shipped with the build.
 */
export async function loadContent({ timeoutMs = 2500 } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(`${env.apiBaseUrl}/content`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) return false
    const data = await response.json()
    applyContent(data?.overrides)
    return true
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}
