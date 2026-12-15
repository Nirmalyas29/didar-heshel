import { createContext, useContext, useState } from 'react'
import ImageField from '@/admin/ImageField'
import { deleteImages, imageIds } from '@/admin/imageApi'
import { Button } from '@/components/ui'
import { apiClient } from '@/services'

/*
 * One editing screen per content section. The fields, their order and their limits
 * all come from lib/contentSchema.js, which is also what the API validates with, so
 * the form can never offer something the site cannot store.
 */
const box = 'mt-1 block w-full rounded-xl border border-cocoa/30 bg-white px-3 py-2'
const blank = (node) => {
  switch (node.type) {
    case 'money':
    case 'number':
      return null
    case 'bool':
      return false
    case 'enum':
      return node.values[0]
    case 'list':
      return []
    case 'objects':
      return []
    case 'group':
      return {}
    default:
      return ''
  }
}

const newItem = (node) => {
  const item = Object.fromEntries(Object.entries(node.of).map(([key, child]) => [key, blank(child)]))
  if (node.key) item[node.key] = `${node.key}-${Math.random().toString(36).slice(2, 7)}`
  return item
}

/** The list with the entry at `index` swapped with its neighbour (`by` is -1 or 1). */
const move = (items, index, by) => {
  const next = [...items]
  ;[next[index], next[index + by]] = [next[index + by], next[index]]
  return next
}

const setAt = (source, path, value) => {
  if (!path.length) return value
  const [head, ...rest] = path
  const copy = Array.isArray(source) ? [...source] : { ...(source ?? {}) }
  copy[head] = setAt(copy[head], rest, value)
  return copy
}

// Lets a photo upload lock the form while it runs, and lets the editor remember what was uploaded.
const EditorContext = createContext({ setBusy: () => {}, track: () => {} })

function Field({ node, path, value, onChange }) {
  const { setBusy, track } = useContext(EditorContext)
  const label = node.label ?? path[path.length - 1]
  const id = `f-${path.join('-')}`

  switch (node.type) {
    case 'text':
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <input id={id} value={value ?? ''} maxLength={node.max} onChange={(e) => onChange(e.target.value)} className={box} />
        </label>
      )
    case 'long':
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <textarea id={id} rows={3} value={value ?? ''} maxLength={node.max} onChange={(e) => onChange(e.target.value)} className={box} />
        </label>
      )
    case 'url': {
      const imageSize = node.upload ? (node.sizeAt?.[path.at(-2)] ?? node.size) : null
      if (imageSize) {
        return <ImageField id={id} label={label} value={value} size={imageSize} fit={node.fit} maxLength={node.max} onChange={onChange} onBusy={setBusy} onUploaded={track} className={box} />
      }
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <input id={id} value={value ?? ''} maxLength={node.max} placeholder="/images/photo.jpg or https://…" onChange={(e) => onChange(e.target.value)} className={box} />
        </label>
      )
    }
    case 'id':
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <input id={id} value={value ?? ''} maxLength={node.max} placeholder="lowercase-with-dashes" onChange={(e) => onChange(e.target.value)} className={box} />
        </label>
      )
    case 'money':
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <input
            id={id}
            type="number"
            min="0"
            step="0.01"
            value={value ?? ''}
            placeholder="blank shows “to be confirmed”"
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
            className={box}
          />
        </label>
      )
    case 'number':
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <input
            id={id}
            type="number"
            min={node.min}
            max={node.max}
            step={node.integer ? 1 : 0.1}
            value={value ?? ''}
            placeholder={node.nullable ? 'optional' : ''}
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
            className={box}
          />
        </label>
      )
    case 'bool':
      return (
        <label className="flex items-center gap-3 py-1">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-5" />
          <span className="font-medium">{label}</span>
        </label>
      )
    case 'enum':
      return (
        <label className="block">
          <span className="font-medium">{label}</span>
          <select id={id} value={value ?? node.values[0]} onChange={(e) => onChange(e.target.value)} className={box}>
            {node.values.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      )
    case 'list':
      return (
        <fieldset className="rounded-xl border border-mustard/60 p-3">
          <legend className="px-2 font-medium">{label}</legend>
          <div className="space-y-2">
            {(value ?? []).map((entry, index) => (
              <div key={index} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  value={entry}
                  maxLength={node.itemMax}
                  onChange={(e) => onChange((value ?? []).map((v, i) => (i === index ? e.target.value : v)))}
                  className={box}
                />
                <Button variant="ghost" size="sm" onClick={() => onChange((value ?? []).filter((_, i) => i !== index))}>
                  Remove
                </Button>
              </div>
            ))}
          </div>
          {(value ?? []).length < node.max && (
            <Button variant="outline" size="sm" className="mt-2" onClick={() => onChange([...(value ?? []), ''])}>
              Add {node.label.toLowerCase()}
            </Button>
          )}
        </fieldset>
      )
    case 'group':
      return (
        <fieldset className="rounded-xl border border-mustard/60 p-3">
          <legend className="px-2 font-medium">{label}</legend>
          <div className="space-y-3">
            {Object.entries(node.of).map(([key, child]) => (
              <Field key={key} node={child} path={[...path, key]} value={value?.[key]} onChange={(next) => onChange({ ...(value ?? {}), [key]: next })} />
            ))}
          </div>
        </fieldset>
      )
    case 'objects': {
      const items = value ?? []
      return (
        <fieldset className="rounded-xl border border-mustard/60 p-3">
          <legend className="px-2 font-medium">{label}</legend>
          <ul className="space-y-3">
            {items.map((item, index) => (
              <li key={index} className="rounded-lg bg-cream-light p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-cocoa-400">
                    {node.label} {index + 1}
                    {node.key && item[node.key] ? ` · ${item[node.key]}` : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    {node.reorder && (
                      <>
                        <Button variant="ghost" size="sm" disabled={index === 0} aria-label={`Move ${node.label.toLowerCase()} ${index + 1} up`} onClick={() => onChange(move(items, index, -1))}>
                          Move up
                        </Button>
                        <Button variant="ghost" size="sm" disabled={index === items.length - 1} aria-label={`Move ${node.label.toLowerCase()} ${index + 1} down`} onClick={() => onChange(move(items, index, 1))}>
                          Move down
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                      Remove
                    </Button>
                  </div>
                </div>
                <div className="mt-2 space-y-3">
                  {Object.entries(node.of).map(([key, child]) => (
                    <Field
                      key={key}
                      node={child}
                      path={[...path, index, key]}
                      value={item[key]}
                      onChange={(next) => onChange(items.map((v, i) => (i === index ? { ...v, [key]: next } : v)))}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {items.length < node.max && (
            <Button variant="outline" size="sm" className="mt-3" onClick={() => onChange([...items, newItem(node)])}>
              Add {node.label.toLowerCase()}
            </Button>
          )}
        </fieldset>
      )
    }
    default:
      return null
  }
}

export default function ContentEditor({ section, value, customized, onSaved, onReset }) {
  const [draft, setDraft] = useState(() => structuredClone(value))
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [version, setVersion] = useState(0) // bumped on save, so photo fields drop their "Press Save" notes
  const [uploaded] = useState(() => new Set())
  const [editor] = useState(() => ({
    setBusy: setUploading,
    track: (url) => imageIds(url).forEach((id) => uploaded.add(id)),
  }))

  const save = async () => {
    setError('')
    setNote('')
    setSaving(true)
    try {
      const data = await apiClient.put('/admin-content', { key: section.key, value: draft })
      const kept = imageIds(data.value)
      const stale = [...imageIds(value), ...uploaded].filter((id) => !kept.has(id))
      uploaded.clear()
      if (stale.length) deleteImages(new Set(stale))
      onSaved(data.value)
      setDraft(structuredClone(data.value))
      setVersion((n) => n + 1)
      setNote('Saved. The live site shows this immediately.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    if (!window.confirm(`Replace your saved ${section.label.toLowerCase()} content with the version built into the site?`)) return
    setError('')
    setSaving(true)
    try {
      await apiClient.delete(`/admin-content?key=${encodeURIComponent(section.key)}`)
      deleteImages(new Set([...imageIds(value), ...uploaded]))
      uploaded.clear()
      onReset()
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-2xl font-semibold">{section.label}</h2>
        <p className="mt-1 max-w-2xl text-cocoa-400">{section.description}</p>
        {customized && <p className="mt-2 text-sm font-medium text-primary">Edited from the admin panel.</p>}
      </header>
      {error && <p role="alert" className="rounded-xl border-2 border-primary p-3 font-medium">{error}</p>}
      {note && <p role="status" className="rounded-xl border border-forest/40 bg-forest-50 p-3 font-medium">{note}</p>}
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <EditorContext value={editor}>
          <fieldset key={version} disabled={uploading} className="min-w-0 space-y-5">
            {Object.entries(section.fields).map(([key, node]) => (
              <Field key={key} node={node} path={[key]} value={draft?.[key]} onChange={(next) => setDraft((current) => setAt(current, [key], next))} />
            ))}
          </fieldset>
        </EditorContext>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving || uploading}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
          <Button variant="ghost" disabled={saving || uploading} onClick={() => setDraft(structuredClone(value))}>
            Undo changes
          </Button>
          {customized && (
            <Button variant="outline" disabled={saving || uploading} onClick={reset}>
              Use built-in version
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
