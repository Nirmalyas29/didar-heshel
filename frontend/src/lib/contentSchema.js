/*
 * What the admin panel may edit, and how it is validated.
 *
 * This file is deliberately free of imports and browser globals: the admin screens
 * render forms from it, and the API validates with the same rules, so a change made
 * in the panel can never store something the site cannot render.
 *
 * Field types
 *   text     single line            long   multi-line (keeps line breaks)
 *   url      '/images/x.jpg' or https://…  ('' allowed, meaning "not set"); with `size` it is a photo upload
 *   id       stable slug: a-z, 0-9 and dashes
 *   money    number of rupees, or null
 *   number   plain number within `min`..`max` (`integer` for whole numbers); `nullable` allows empty
 *   bool     true / false
 *   enum     one of `values`
 *   list     array of one simple type (`of`)
 *   objects  array of groups (`of` holds the fields), merged item by item by `key`
 *   group    nested set of `of` fields
 *
 * Every `text`/`long` field is trimmed and stripped of control characters. A field
 * marked `nullable` stores null when left empty, which the site treats as "to be added".
 */

const MOTIFS = ['handi', 'bowl', 'leaf']
const TONES = ['clay', 'terracotta', 'mustard', 'forest']
const AVAILABILITY = ['available', 'limited', 'soldOut', 'tbc']

const text = (label, max, extra = {}) => ({ type: 'text', label, max, ...extra })
const long = (label, max, extra = {}) => ({ type: 'long', label, max, ...extra })
// Upload sizes, in pixels, matching the shape of the space on the page.
const TALL = [960, 1200] // 4:5
const WIDE = [960, 720] // 4:3
const SQUARE = [800, 800]
// A whole menu page: shown uncropped, shrunk to fit this box.
const menuPage = (label) => ({ type: 'url', label, max: 400, upload: true, size: [1600, 2200], fit: true })
const image = (label, size, sizeAt) => ({ type: 'url', label, max: 400, upload: true, size, sizeAt })

const photo = {
  type: 'group',
  label: 'Photo',
  of: {
    label: text('Space label', 60),
    hint: text('Space hint', 120),
    alt: text('Alt text (for screen readers)', 160),
  },
}

export const SECTIONS = [
  {
    key: 'home',
    label: 'Homepage',
    description: 'Everything on the home page: the opening banner, the dishes shown, the weekend band and the closing calls to action.',
    fields: {
      hero: {
        type: 'group',
        label: 'Opening banner',
        of: {
          eyebrow: text('Small Bengali line above the title', 60),
          title: text('Headline', 120),
          text: text('Line under the headline', 300),
          image: image('Background photo', TALL),
        },
      },
      highlights: {
        type: 'group',
        label: 'From our kitchen',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          text: text('Intro line', 300),
          items: {
            type: 'objects',
            label: 'Dish',
            max: 6,
            of: {
              title: text('Dish name', 80),
              text: long('Description', 240),
              price: { type: 'money', label: 'Price (₹)', nullable: true },
              image: image('Photo', TALL),
              motif: { type: 'enum', label: 'Placeholder motif', values: MOTIFS },
              tone: { type: 'enum', label: 'Placeholder colour', values: TONES },
            },
          },
        },
      },
      weekend: {
        type: 'group',
        label: 'This weekend',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          text: text('Intro line', 300),
          note: text('Small note (optional)', 200, { nullable: true }),
          items: {
            type: 'objects',
            label: 'Special dish',
            max: 8,
            of: {
              title: text('Dish name', 80),
              text: long('Description', 240),
              price: { type: 'money', label: 'Price (₹)', nullable: true },
              image: image('Photo', SQUARE),
              motif: { type: 'enum', label: 'Placeholder motif', values: MOTIFS },
            },
          },
        },
      },
      story: {
        type: 'group',
        label: 'Story teaser',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          image: image('Photo', TALL),
          paragraphs: { type: 'list', label: 'Paragraph', of: 'long', max: 6, itemMax: 600 },
        },
      },
      catering: {
        type: 'group',
        label: 'Catering invitation',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          text: text('Line under the heading', 300),
          cta: text('Button label', 60),
          message: long('WhatsApp message it opens with', 400),
        },
      },
      order: {
        type: 'group',
        label: 'Closing call to action',
        of: {
          title: text('Heading', 120),
          text: text('Line under the heading', 300),
        },
      },
    },
  },
  {
    key: 'menu',
    label: 'Menu',
    description: 'Top image, categories and dishes. Prices and availability here also control what the ordering system accepts.',
    fields: {
      hero: {
        type: 'group',
        label: 'Top of the Menu page (menu photos open in the "Check menu" popup, not directly on the page)',
        of: {
          buttonLabel: text('Popup button text', 40),
          alt: text('Photo description (for screen readers)', 160),
          photos: { type: 'objects', label: 'Menu photo', max: 20, reorder: true, of: { image: menuPage('Menu photo') } },
        },
      },
      meta: {
        type: 'group',
        label: 'Menu settings',
        of: {
          currencySymbol: text('Currency symbol', 4),
          eyebrow: text('Small Bengali line above the "Menu" heading', 60),
          weekendEyebrow: text('Bengali line on the weekend band in the menu', 60),
        },
      },
      fullMenu: {
        type: 'group',
        label: 'Full menu download (visitors get every page with one click)',
        of: {
          buttonLabel: text('Button text', 40),
          pages: { type: 'objects', label: 'Menu page', max: 12, reorder: true, of: { image: menuPage('Menu page image') } },
        },
      },
      categories: {
        type: 'objects',
        label: 'Category',
        key: 'id',
        max: 20,
        of: {
          id: { type: 'id', label: 'Short id (used in links)', max: 24 },
          name: text('Name', 60),
          nameBn: text('Bengali name', 60),
          motif: { type: 'enum', label: 'Placeholder motif', values: MOTIFS },
          tone: { type: 'enum', label: 'Placeholder colour', values: TONES },
        },
      },
      dishes: {
        type: 'objects',
        label: 'Dish',
        key: 'id',
        max: 300,
        of: {
          id: { type: 'id', label: 'Short id (stable; keep it if you rename the dish)', max: 60 },
          categoryId: text('Category id', 40),
          nameEn: text('Name', 80),
          nameBn: text('Bengali name', 80),
          description: long('Description', 240),
          price: { type: 'money', label: 'Price (₹)', nullable: true },
          availability: { type: 'enum', label: 'Availability', values: AVAILABILITY },
          image: image('Photo', WIDE),
          weekendSpecial: { type: 'bool', label: 'Also show in the weekend specials' },
          sample: { type: 'bool', label: 'Still placeholder text' },
        },
      },
    },
  },
  {
    key: 'story',
    label: 'Our story',
    description: 'The /about page. Anything left empty shows as a marked "to be added" space, so you can fill it in when you are ready.',
    fields: {
      name: text('Her name', 80, { nullable: true }),
      hero: {
        type: 'group',
        label: 'Opening',
        of: {
          titleBn: text('Small Bengali line', 80),
          title: text('Headline', 120),
          lede: long('Standfirst', 300),
          intro: long('Introduction', 900, { nullable: true }),
          introPrompt: text('Prompt shown while the introduction is empty', 200),
          portrait: { type: 'group', label: 'Portrait', of: { src: image('Photo', TALL), ...photo.of } },
        },
      },
      hands: {
        type: 'group',
        label: 'Her hands',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          intro: long('Intro line', 400),
          text: long('Her words about her hands', 900, { nullable: true }),
          prompt: text('Prompt shown while empty', 200),
          photos: {
            type: 'objects',
            label: 'Photo',
            max: 4,
            of: { src: image('Photo', SQUARE, { 1: TALL }), ...photo.of }, // the middle photo is an arch
          },
        },
      },
      traditions: {
        type: 'group',
        label: 'Her cooking traditions',
        of: {
          title: text('Heading', 120),
          intro: long('Intro line', 400),
          notePrompt: text('Prompt shown while "how she uses it" is empty', 200),
          items: {
            type: 'objects',
            label: 'Tradition',
            max: 6,
            of: {
              bn: text('Bengali name', 60),
              en: text('English name', 60),
              about: long('What it is', 400),
              note: long('How she uses it', 600, { nullable: true }),
              photo: { type: 'group', label: 'Photo', of: { src: image('Photo', SQUARE), ...photo.of } },
            },
          },
        },
      },
      recipes: {
        type: 'group',
        label: 'Family recipes',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          intro: long('Intro line', 400),
          titlePrompt: text('Prompt shown while a dish name is empty', 120),
          notePrompt: text('Prompt shown while a note is empty', 240),
          items: {
            type: 'objects',
            label: 'Recipe',
            key: 'id',
            max: 6,
            of: {
              id: { type: 'id', label: 'Short id', max: 24 },
              title: text('Dish name', 80, { nullable: true }),
              note: long("Her words about it", 900, { nullable: true }),
              photo: { type: 'group', label: 'Photo', of: { src: image('Photo', WIDE), ...photo.of } },
            },
          },
        },
      },
      philosophy: {
        type: 'group',
        label: 'What a home-cooked meal means',
        of: {
          title: text('Heading', 120),
          quote: long('Her quote', 900, { nullable: true }),
          quotePrompt: text('Prompt shown while the quote is empty', 300),
          questions: {
            type: 'objects',
            label: 'Short answer',
            max: 6,
            of: {
              heading: text('Topic', 60),
              text: long('Her answer', 600, { nullable: true }),
              prompt: text('Prompt shown while empty', 200),
            },
          },
        },
      },
      message: {
        type: 'group',
        label: 'A message from her',
        of: {
          title: text('Heading', 120),
          prompt: text('Prompt shown while empty', 300),
          paragraphs: { type: 'list', label: 'Paragraph', of: 'long', max: 8, itemMax: 900, nullable: true },
          photo: { type: 'group', label: 'Photo', of: { src: image('Photo', TALL), ...photo.of } },
        },
      },
      meal: {
        type: 'group',
        label: 'The order of a Bengali meal',
        of: {
          title: text('Heading', 120),
          intro: long('Intro line', 400),
          courses: {
            type: 'objects',
            label: 'Course',
            max: 10,
            of: {
              bn: text('Bengali name', 40),
              en: text('English name', 60),
              about: long('Description', 300),
              family: long('How her family does it', 400, { nullable: true }),
            },
          },
        },
      },
      closing: {
        type: 'group',
        label: 'Closing',
        of: {
          bn: text('Small Bengali line', 60),
          title: text('Heading', 120),
          text: text('Line under the heading', 300),
        },
      },
    },
  },
  {
    key: 'feedback',
    label: 'Guest feedback',
    description: 'The rating and sliding guest comments shown just above the footer on every page. Nothing is shown until you add at least one feedback.',
    fields: {
      heading: {
        type: 'group',
        label: 'Heading',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
        },
      },
      summary: {
        type: 'group',
        label: 'Overall rating (leave both empty to work them out from the feedback below)',
        of: {
          overall: { type: 'number', label: 'Overall rating out of 5, e.g. 4.8', min: 0, max: 5, nullable: true },
          count: { type: 'number', label: 'Number of reviews to display, e.g. 126', min: 0, max: 1000000, integer: true, nullable: true },
        },
      },
      items: {
        type: 'objects',
        label: 'Feedback',
        key: 'id',
        max: 30,
        reorder: true,
        of: {
          id: { type: 'id', label: 'Short id (lowercase, dashes)', max: 40 },
          name: text('Guest name', 80),
          place: text('Place or occasion (optional)', 80, { nullable: true }),
          rating: { type: 'number', label: 'Stars given (1 to 5)', min: 1, max: 5, integer: true },
          text: long('What they wrote', 400),
        },
      },
    },
  },
  {
    key: 'site',
    label: 'Contact & footer',
    description: 'Phone, email, address, hours and the WhatsApp number. These appear in the header, footer, contact page and every WhatsApp button.',
    fields: {
      name: { type: 'group', label: 'Brand name', of: { en: text('English', 60), bn: text('Bengali', 60) } },
      taglineBn: text('Bengali tagline', 60),
      tagline: text('Tagline', 200),
      description: text('Description used by search engines', 300),
      contact: {
        type: 'group',
        label: 'Contact details',
        of: {
          whatsappNumber: { type: 'text', label: 'WhatsApp number (digits only, with country code)', max: 20 },
          whatsappMessage: long('Default WhatsApp message', 300),
          phone: text('Phone (leave empty to hide)', 40),
          email: text('Email (leave empty to hide)', 80),
          address: long('Address (leave empty to hide)', 300),
          hours: text('Opening hours (leave empty to hide)', 120),
        },
      },
      social: {
        type: 'group',
        label: 'Social links',
        of: { instagram: { type: 'url', label: 'Instagram URL', max: 200 }, facebook: { type: 'url', label: 'Facebook URL', max: 200 } },
      },
    },
  },
  {
    key: 'contact',
    label: 'Contact page',
    description: 'The /contact page: enquiries, catering, the occasion list and the questions at the bottom.',
    fields: {
      hero: { type: 'group', label: 'Opening', of: { bn: text('Small Bengali line', 60), title: text('Heading', 120), text: long('Intro line', 400) } },
      food: {
        type: 'group',
        label: 'Food enquiries',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          text: long('Intro line', 300),
          cta: text('Button label', 60),
          message: long('WhatsApp message', 300),
        },
      },
      catering: {
        type: 'group',
        label: 'Occasion catering',
        of: {
          eyebrow: text('Small Bengali line above the heading', 60),
          title: text('Heading', 120),
          text: long('Intro line', 300),
          confirm: long('Note under the form', 400),
          message: long('WhatsApp message', 300),
        },
      },
      faqHeading: {
        type: 'group',
        label: 'Questions heading',
        of: {
          eyebrow: text('Small Bengali line', 60),
          title: text('Heading', 120),
        },
      },
      occasions: {
        type: 'objects',
        label: 'Occasion',
        key: 'id',
        max: 12,
        of: { id: { type: 'id', label: 'Short id', max: 24 }, label: text('Name', 40), bn: text('Bengali name', 40) },
      },
      faqs: {
        type: 'objects',
        label: 'Question',
        max: 20,
        of: { q: text('Question', 160), a: long('Answer', 900) },
      },
    },
  },
]

export const SECTION_KEYS = SECTIONS.map((s) => s.key)
export const sectionByKey = (key) => SECTIONS.find((s) => s.key === key) ?? null

/** A validation failure the admin can act on. */
export class ContentError extends Error {
  constructor(message) {
    super(message)
    this.name = 'ContentError'
    this.status = 422
  }
}

// PostgreSQL rejects NUL, and other control characters have no place in site copy.
// oxlint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const clean = (value) => value.replace(CONTROL, '').replace(/\r\n/g, '\n').trim()
const isPlain = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

function checkText(node, value, path) {
  if (value === null || value === '') return node.nullable ? null : ''
  if (typeof value !== 'string') throw new ContentError(`${path} must be text.`)
  const result = clean(value)
  if (!result) return node.nullable ? null : ''
  if (result.length > node.max) throw new ContentError(`${path} is too long (max ${node.max} characters).`)
  return result
}

function sanitizeValue(node, value, path) {
  switch (node.type) {
    case 'text':
    case 'long':
      return checkText(node, value, path)
    case 'url': {
      const url = checkText(node, value, path)
      if (!url) return ''
      if (url.length > node.max) throw new ContentError(`${path} is too long (max ${node.max}).`)
      if (!url.startsWith('/') && !/^https:\/\/[^\s]+$/i.test(url)) throw new ContentError(`${path} must start with / or https:// .`)
      return url
    }
    case 'id': {
      const id = checkText(node, value, path)
      if (!id) throw new ContentError(`${path} cannot be empty.`)
      if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || id.length > node.max) {
        throw new ContentError(`${path} may only contain lowercase letters, numbers and dashes.`)
      }
      return id
    }
    case 'money': {
      if (value === null || value === '' || value === undefined) {
        if (node.nullable) return null
        throw new ContentError(`${path} needs a number.`)
      }
      const number = typeof value === 'string' ? Number(value) : value
      if (typeof number !== 'number' || !Number.isFinite(number) || number < 0 || number > 1_000_000) {
        throw new ContentError(`${path} must be a number between 0 and 10,00,000.`)
      }
      return Math.round(number * 100) / 100
    }
    case 'number': {
      if (value === null || value === '' || value === undefined) {
        if (node.nullable) return null
        throw new ContentError(`${path} needs a number.`)
      }
      const number = typeof value === 'string' ? Number(value) : value
      if (typeof number !== 'number' || !Number.isFinite(number) || number < node.min || number > node.max) {
        throw new ContentError(`${path} must be a number between ${node.min} and ${node.max}.`)
      }
      if (node.integer && !Number.isInteger(number)) throw new ContentError(`${path} must be a whole number.`)
      return Math.round(number * 100) / 100
    }
    case 'bool':
      if (typeof value === 'boolean') return value
      if (value === 'true' || value === 'false') return value === 'true'
      throw new ContentError(`${path} must be yes or no.`)
    case 'enum':
      if (!node.values.includes(value)) throw new ContentError(`${path} must be one of: ${node.values.join(', ')}.`)
      return value
    case 'list': {
      if (value === null && node.nullable) return null
      if (!Array.isArray(value)) throw new ContentError(`${path} must be a list.`)
      if (value.length > node.max) throw new ContentError(`${path} has too many entries (max ${node.max}).`)
      if (!value.length && node.nullable) return null
      return value.map((item, i) => {
        if (typeof item !== 'string') throw new ContentError(`${path} entry ${i + 1} must be text.`)
        const entry = clean(item)
        if (entry.length > node.itemMax) throw new ContentError(`${path} entry ${i + 1} is too long (max ${node.itemMax}).`)
        return entry
      })
    }
    case 'objects': {
      if (!Array.isArray(value)) throw new ContentError(`${path} must be a list.`)
      if (value.length > node.max) throw new ContentError(`${path} has too many entries (max ${node.max}).`)
      const seen = new Set()
      return value.map((item, i) => {
        if (!isPlain(item)) throw new ContentError(`${path} entry ${i + 1} is not valid.`)
        const clean_ = sanitizeFields(node.of, item, `${node.label ?? path} ${i + 1}`)
        if (node.key) {
          if (seen.has(clean_[node.key])) throw new ContentError(`${path}: "${clean_[node.key]}" is used twice.`)
          seen.add(clean_[node.key])
        }
        return clean_
      })
    }
    case 'group': {
      if (!isPlain(value)) throw new ContentError(`${path} is not valid.`)
      return sanitizeFields(node.of, value, node.label ?? path)
    }
    default:
      throw new ContentError(`${path} has an unknown type.`)
  }
}

function sanitizeFields(fields, value, label) {
  const result = {}
  for (const [key, node] of Object.entries(fields)) {
    if (!(key in value)) continue
    result[key] = sanitizeValue(node, value[key], node.label ?? `${label} → ${key}`)
  }
  return result
}

/** Clean section content, or throw a ContentError naming the field that is wrong. */
export function sanitizeSection(key, value) {
  const section = sectionByKey(key)
  if (!section) throw new ContentError(`Unknown section "${key}".`)
  if (!isPlain(value)) throw new ContentError('Section content must be an object.')
  return sanitizeFields(section.fields, value)
}

/**
 * Saved content over defaults. Plain objects merge, so a newly added field in code
 * still appears; lists of objects merge item by item (by id when there is one),
 * so editing one dish does not wipe the rest of its fields.
 */
export function mergeContent(base, overrides) {
  if (!isPlain(overrides)) return base
  const result = { ...base }
  for (const [key, value] of Object.entries(overrides)) {
    if (!(key in result)) continue
    result[key] = mergeValue(result[key], value)
  }
  return result
}

function mergeValue(base, value) {
  if (Array.isArray(value)) {
    if (!Array.isArray(base)) return value
    const byKey = value.every((v) => isPlain(v) && typeof v.id === 'string') && base.every((v) => isPlain(v) && typeof v.id === 'string')
    if (byKey) {
      const known = new Map(base.map((item) => [item.id, item]))
      return value.map((item) => mergeValue(known.get(item.id) ?? {}, item))
    }
    return value.map((item, i) => (i < base.length ? mergeValue(base[i], item) : item))
  }
  if (isPlain(value) && isPlain(base)) {
    const result = { ...base }
    for (const [key, item] of Object.entries(value)) result[key] = mergeValue(base[key], item)
    return result
  }
  return value
}
