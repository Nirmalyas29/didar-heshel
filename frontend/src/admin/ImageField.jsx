import { useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { imageToWebp } from '@/imageToWebp'
import { apiClient } from '@/services'

/*
 * A photo field for the admin panel: choose a file from this device, or paste a link.
 * The chosen file is cropped to the slot's shape and shrunk to a small WebP in the
 * browser (imageToWebp), then sent to /api/images, which stores it in PostgreSQL and
 * answers with a short URL (/api/images?id=…) that is saved as the field's value.
 */
const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(new Error('That photo could not be read.'))
    reader.readAsDataURL(blob)
  })

export default function ImageField({ id, label, value, size, maxLength, onChange, onBusy, className }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showLink, setShowLink] = useState(false)

  const setWorking = (state) => {
    setBusy(state)
    onBusy?.(state)
  }

  async function pick(event) {
    const file = event.target.files?.[0]
    event.target.value = '' // lets the same file be chosen again later
    if (!file) return
    setError('')
    setWorking(true)
    try {
      const { blob } = await imageToWebp(file, size)
      const data = await blobToBase64(blob)
      const { url } = await apiClient.post('/images', { data }, { timeout: 60000 })
      onChange(url)
    } catch (e) {
      setError(e?.status === 401 ? 'Your session has ended. Sign in again, then retry.' : (e?.message ?? 'The photo could not be uploaded.'))
    } finally {
      setWorking(false)
    }
  }

  return (
    <div className="block">
      <span className="font-medium">{label}</span>
      <div className="mt-1 flex flex-wrap items-start gap-4">
        <div
          className="flex w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-cocoa/30 bg-cream-deep text-center text-xs text-cocoa/70"
          style={{ aspectRatio: `${size[0]} / ${size[1]}` }}
        >
          {value ? <img src={value} alt="" className="size-full object-cover" /> : <span className="px-1">No photo</span>}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.heic,.heif"
            onChange={pick}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>
              {busy ? 'Uploading…' : value ? 'Change photo' : 'Choose photo'}
            </Button>
            {value && (
              <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => onChange('')}>
                Remove
              </Button>
            )}
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => setShowLink((v) => !v)}>
              {showLink ? 'Hide link' : 'Use a link'}
            </Button>
          </div>
          <p className="text-sm text-cocoa/70">
            Pick a photo from this device. It is cropped to {size[0]}×{size[1]} and shrunk automatically.
          </p>
          {showLink && (
            <input
              id={id}
              value={value ?? ''}
              maxLength={maxLength}
              placeholder="/images/photo.jpg or https://…"
              onChange={(e) => onChange(e.target.value)}
              className={className}
            />
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
