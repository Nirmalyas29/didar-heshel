import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { imageToWebp } from '@/imageToWebp'
import { uploadImage } from '@/admin/imageApi'

/*
 * The one photo control for the whole admin panel (menu dishes, home banners, Our story, catering…).
 * Choose a file, drag one in, or paste a link. A chosen file is checked, cropped to the shape of its
 * slot and shrunk to a small WebP in the browser (imageToWebp), then stored by /api/images in PostgreSQL.
 * The field's value is the short URL the server answers with; nothing is final until the form is saved.
 */
const MAX_BYTES = 5 * 1024 * 1024

const sniff = (b) => {
  const at = (i) => String.fromCharCode(...b.slice(i, i + 4))
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b[0] === 0x89 && at(1) === 'PNG\r') return 'png'
  if (at(0) === 'RIFF' && at(8) === 'WEBP') return 'webp'
  return null
}

/** Returns a message when the file may not be used, otherwise ''. Looks at the bytes, not just the name. */
async function problemWith(file) {
  if (!file.size) return 'That file is empty.'
  if (file.size > MAX_BYTES) return `That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is 5 MB. Choose a smaller photo.`
  if (!/\.(jpe?g|png|webp)$/i.test(file.name) || !sniff(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) {
    return 'Only JPG, JPEG, PNG and WebP photos can be used.'
  }
  return ''
}

const validLink = (value) => !value || value.startsWith('/') || /^https:\/\/\S+$/i.test(value)

export default function ImageField({ id, label, value, size, maxLength, onChange, onBusy, onUploaded, className }) {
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
    if (problem) return setError(problem)
    setStage('preparing')
    setProgress(0)
    onBusy?.(true)
    try {
      const { blob } = await imageToWebp(file, size)
      setPreview(URL.createObjectURL(blob)) // shown at once, while the upload runs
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
    event.target.value = '' // lets the same file be chosen again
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
            <img src={shown} alt="" className="size-full object-cover" onError={() => setBroken(shown)} />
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
            className={cn('rounded-xl border-2 border-dashed p-3 text-center sm:text-left', dragging ? 'border-primary bg-cream-deep' : 'border-cocoa/30')}
          >
            <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" tabIndex={-1} aria-label={`Choose a photo for ${label}`} />
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <Button type="button" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
                {value ? 'Replace photo' : 'Browse files'}
              </Button>
              {value && (
                <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => { setDone(''); setError(''); onChange('') }}>
                  Remove
                </Button>
              )}
            </div>
            <p className="mt-2 text-sm text-cocoa/70">or drag a photo here · JPG, PNG or WebP · up to 5 MB</p>
            <p className="text-sm text-cocoa/70">
              It is cropped to {size[0]}×{size[1]} and shrunk automatically.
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
