import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { imageToWebp } from '@/imageToWebp'
import { uploadImage } from '@/admin/imageApi'

/*
 * One photo control for the whole admin panel: menu dishes, banners, Our Story, catering, and more.
 * A selected file is cropped and converted to WebP in the browser, then uploaded to /api/images.
 * The form must still be saved to publish the returned URL in the site content.
 */
const MAX_BYTES = 20 * 1024 * 1024
const IMAGE_EXTENSION = /\.(?:jpe?g|png|webp|gif|bmp|avif|svg|heic|heif)$/i

/** Quickly rejects empty, oversized, or clearly non-image files before decoding. */
async function problemWith(file) {
  if (!file.size) return 'That file is empty.'
  if (file.size > MAX_BYTES) return `That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is 20 MB. Choose a smaller photo.`

  // Let the browser decoder and imageToWebp validate the actual content.
  // This accepts common formats, including iPhone HEIC/HEIF photos.
  if (!file.type?.toLowerCase().startsWith('image/') && !IMAGE_EXTENSION.test(file.name)) {
    return 'Choose an image file. JPG, PNG, WebP, GIF, BMP, AVIF, SVG and HEIC/HEIF are supported.'
  }
  return ''
}

const validLink = (value) => !value || value.startsWith('/') || /^https:\/\/\S+$/i.test(value)

export default function ImageField({ id, label, value, size, fit = false, maxLength, onChange, onBusy, onUploaded, className }) {
  const inputRef = useRef(null)
  const linkId = useId()
  const [stage, setStage] = useState('idle') // idle | preparing | uploading
  const [progress, setProgress] = useState(0)
  const [preview, setPreview] = useState('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [broken, setBroken] = useState('')
  const busy = stage !== 'idle'

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  async function take(file) {
    if (!file || busy) return
    setError('')
    setDone('')

    const problem = await problemWith(file)
    if (problem) {
      setError(problem)
      return
    }

    setStage('preparing')
    setProgress(0)
    onBusy?.(true)

    try {
      const { blob } = await imageToWebp(file, size, { fit })
      setPreview(URL.createObjectURL(blob))
      setStage('uploading')

      const url = await uploadImage(blob, setProgress)
      onUploaded?.(url)
      onChange(url)
      setDone(value ? 'Photo replaced. Press Save to publish it.' : 'Photo uploaded. Press Save to publish it.')
    } catch (e) {
      setError(e?.status === 401 ? 'Your session has ended. Sign in again, then retry.' : (e?.message ?? 'The photo could not be uploaded.'))
    } finally {
      setPreview('')
      setStage('idle')
      onBusy?.(false)
    }
  }

  const pick = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    take(file)
  }

  const drop = (event) => {
    event.preventDefault()
    setDragging(false)
    const files = [...(event.dataTransfer?.files ?? [])]
    if (files.length > 1) setError('Only one photo goes in each place, so the first one was used.')
    take(files[0])
  }

  const shown = preview || value
  const linkProblem = validLink(value) ? '' : 'A link must start with / or https://'

  return (
    <div role="group" aria-labelledby={`${id}-label`} className="space-y-2">
      <span id={`${id}-label`} className="block font-medium">
        {label}
      </span>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div
          className="flex w-full max-w-[14rem] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-cocoa/30 bg-cream-deep text-center text-sm text-cocoa/70 sm:w-40"
          style={{ aspectRatio: `${size[0]} / ${size[1]}` }}
        >
          {shown && broken !== shown ? (
            <img src={shown} alt="" className={fit ? 'size-full object-contain' : 'size-full object-cover'} onError={() => setBroken(shown)} />
          ) : (
            <span className="px-2">{shown ? 'Preview unavailable' : 'No photo yet'}</span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              if (!busy) setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={drop}
            className={cn(
              'rounded-xl border-2 border-dashed p-3 text-center sm:text-left',
              dragging ? 'border-primary bg-cream-deep' : 'border-cocoa/30',
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*,.heic,.heif,.svg"
              onChange={pick}
              className="sr-only"
              tabIndex={-1}
              aria-label={`Choose a photo for ${label}`}
            />
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <Button type="button" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
                {value ? 'Choose another photo' : 'Choose photo from device'}
              </Button>
              {value && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setDone('')
                    setError('')
                    onChange('')
                  }}
                >
                  Remove
                </Button>
              )}
            </div>
            <p className="mt-2 text-sm text-cocoa/70">Or drag a photo here. Common image formats are converted to WebP (up to 20 MB).</p>
            <p className="text-sm text-cocoa/70">
              {fit ? `The whole page is kept (no cropping) and shrunk to fit ${size[0]}×${size[1]}.` : `It is cropped to ${size[0]}×${size[1]} and shrunk automatically.`}
            </p>
          </div>

          {busy && (
            <div role="status" className="text-sm">
              <progress value={stage === 'uploading' ? progress : undefined} max="100" className="block h-2 w-full" aria-label="Upload progress" />
              <span>{stage === 'preparing' ? 'Preparing photo…' : `Uploading… ${progress}%`}</span>
            </div>
          )}
          {done && !busy && !error && (
            <p role="status" className="text-sm font-medium text-forest">
              {done}
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm font-medium text-primary">
              {error}
            </p>
          )}

          <label htmlFor={linkId} className="block text-sm">
            <span className="text-cocoa/70">Or use a photo link</span>
            <input
              id={linkId}
              value={value ?? ''}
              maxLength={maxLength}
              disabled={busy}
              placeholder="/images/photo.jpg or https://…"
              onChange={(e) => {
                setDone('')
                onChange(e.target.value)
              }}
              className={className}
            />
          </label>
          {linkProblem && (
            <p role="alert" className="text-sm font-medium text-primary">
              {linkProblem}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
