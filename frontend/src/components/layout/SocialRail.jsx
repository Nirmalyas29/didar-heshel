import { SITE } from '@/config/site'

/*
 * Facebook and Instagram badges pinned to the middle of the right edge. They show only the icon until
 * hovered or focused, then slide out to show the name. The links are the ones saved in the admin panel
 * under "Contact & footer"; a network with no link saved is simply not shown.
 */
const isWebLink = (url) => /^https?:\/\/\S+$/i.test(url ?? '')

const SVG = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }

const NETWORKS = [
  {
    key: 'facebook',
    label: 'Facebook',
    tint: 'bg-[#1877f2]',
    icon: (
      <svg {...SVG}>
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    key: 'instagram',
    label: 'Instagram',
    tint: 'bg-[linear-gradient(45deg,#f09433,#dc2743,#bc1888)]',
    icon: (
      <svg {...SVG}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
      </svg>
    ),
  },
]

export default function SocialRail() {
  const shown = NETWORKS.filter((n) => isWebLink(SITE.social?.[n.key]))
  if (!shown.length) return null

  return (
    <nav aria-label="Social media" className="fixed top-1/2 right-0 z-30 flex -translate-y-1/2 flex-col items-end gap-2">
      {shown.map((n) => (
        <a
          key={n.key}
          href={SITE.social[n.key]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${n.label} (opens in a new tab)`}
          className={`group flex h-11 items-center rounded-l-full pr-3 pl-3 text-white shadow-lifted outline-offset-2 focus-visible:outline-2 focus-visible:outline-mustard ${n.tint}`}
        >
          {n.icon}
          <span className="ml-0 max-w-0 overflow-hidden text-sm font-medium whitespace-nowrap opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[6rem] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-[6rem] group-focus-visible:opacity-100 motion-reduce:transition-none">
            {n.label}
          </span>
        </a>
      ))}
    </nav>
  )
}
