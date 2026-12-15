import { useState } from 'react'
import { Button, Icon } from '@/components/ui'
import { MENU } from '@/content/menu'
import { cn } from '@/lib/cn'

/*
 * "Download full menu": one click saves every page image the admin uploaded (Admin → Menu → Full menu
 * download), in order, as menu-page-1, menu-page-2… Shown only when at least one page has been uploaded.
 * A browser may ask once to allow several downloads from this site; that is the browser's own safeguard.
 */
const EXTENSIONS = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function save(url, name) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const blob = await response.blob()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${name}.${EXTENSIONS[blob.type] ?? 'jpg'}`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

export default function MenuDownload({ center = false }) {
  const [status, setStatus] = useState({ busy: false, text: '', failed: [] })
  const pages = (MENU.fullMenu?.pages ?? []).map((p) => p?.image).filter(Boolean)
  if (!pages.length) return null

  async function download() {
    setStatus({ busy: true, text: '', failed: [] })
    const failed = []
    for (const [i, url] of pages.entries()) {
      setStatus({ busy: true, text: pages.length > 1 ? `Downloading page ${i + 1} of ${pages.length}…` : 'Downloading…', failed: [] })
      try {
        await save(url, pages.length > 1 ? `didar-heshel-menu-page-${i + 1}` : 'didar-heshel-menu')
      } catch {
        failed.push({ url, page: i + 1 })
      }
      if (i < pages.length - 1) await pause(600)
    }
    setStatus({
      busy: false,
      failed,
      text: failed.length ? 'Some pages could not be downloaded. Open them here instead:' : pages.length > 1 ? 'Menu downloaded. Check your downloads folder.' : 'Menu downloaded.',
    })
  }

  return (
    <div className={cn('animate-fade-up mt-7 flex flex-col gap-3', center ? 'items-center' : 'items-start')} style={{ animationDelay: '240ms' }}>
      <Button type="button" onClick={download} disabled={status.busy}>
        <Icon name="download" className="h-5 w-5" />
        {status.busy ? 'Downloading…' : MENU.fullMenu?.buttonLabel || 'Download full menu'}
      </Button>
      <p role="status" className="text-sm text-cocoa-400">
        {status.text}
        {status.failed.map((f) => (
          <a key={f.url} href={f.url} target="_blank" rel="noopener noreferrer" className="ml-2 font-medium text-primary underline">
            Page {f.page}
          </a>
        ))}
      </p>
    </div>
  )
}
