import { useCallback, useEffect, useState } from 'react'
import ContentEditor from '@/admin/ContentEditor'
import OrdersPanel from '@/admin/OrdersPanel'
import SignIn from '@/admin/SignIn'
import { Seo } from '@/components/common'
import { Button, Section } from '@/components/ui'
import { applyContent, currentContent } from '@/lib/content'
import { SECTIONS } from '@/lib/contentSchema'
import { apiClient } from '@/services'

/*
 * One admin area for the whole site: orders, every editable section of the front
 * end, and the account itself. The editing screens are generated from
 * lib/contentSchema.js, so a section added there appears here without new UI code.
 */
const TABS = [
  { key: 'orders', label: 'Orders' },
  ...SECTIONS.map((section) => ({ key: section.key, label: section.label })),
  { key: 'security', label: 'Security' },
]

const box = 'mt-1 block w-full rounded-xl border border-cocoa/30 bg-white px-3 py-2'

function SecurityPanel() {
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setNote('')
    const { currentPassword, newPassword, confirm } = event.target.elements
    if (newPassword.value !== confirm.value) {
      setError('The two new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await apiClient.patch('/admin-session', { currentPassword: currentPassword.value, newPassword: newPassword.value })
      setNote('Password changed. Use the new one next time you sign in.')
      event.target.reset()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-md">
      <h2 className="text-2xl font-semibold">Security</h2>
      <p className="mt-1 text-cocoa-400">Change the password for this admin account.</p>
      {error && <p role="alert" className="mt-4 rounded-xl border-2 border-primary p-3 font-medium">{error}</p>}
      {note && <p role="status" className="mt-4 rounded-xl border border-forest/40 p-3 font-medium">{note}</p>}
      <form onSubmit={submit} className="mt-5 flex flex-col gap-3">
        <label className="block">
          <span className="font-medium">Current password</span>
          <input name="currentPassword" type="password" autoComplete="current-password" required className={box} />
        </label>
        <label className="block">
          <span className="font-medium">New password</span>
          <input name="newPassword" type="password" autoComplete="new-password" required className={box} />
        </label>
        <label className="block">
          <span className="font-medium">New password again</span>
          <input name="confirm" type="password" autoComplete="new-password" required className={box} />
        </label>
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Change password'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-cocoa-400">
        Forgot it instead? Sign out, choose “Forgot password?” and use the recovery code from your hosting settings.
      </p>
    </div>
  )
}

export function Component() {
  const [auth, setAuth] = useState(null) // null = checking
  const [view, setView] = useState('orders')
  const [overrides, setOverrides] = useState({})
  const [error, setError] = useState('')

  const signedOut = useCallback(() => {
    setAuth(false)
    setView('orders')
  }, [])

  useEffect(() => {
    apiClient.get('/admin-session').then(
      () => setAuth(true),
      (e) => {
        setAuth(false)
        if (e.status !== 401) setError(e.message)
      },
    )
  }, [])

  useEffect(() => {
    if (auth !== true) return
    apiClient.get('/admin-content').then(
      (data) => {
        setOverrides(data?.overrides ?? {})
        // Screens edit the live content objects, so the panel shows exactly what visitors see.
        applyContent(data?.overrides)
      },
      (e) => {
        if (e.status === 401) signedOut()
        else setError(e.message)
      },
    )
  }, [auth, signedOut])

  const section = SECTIONS.find((s) => s.key === view)
  const content = currentContent()

  return (
    <Section className="py-10 sm:py-12 lg:py-14" width="wide">
      <Seo title="Admin" />
      <meta name="robots" content="noindex" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Admin</h1>
        {auth === true && (
          <Button variant="ghost" onClick={() => apiClient.delete('/admin-session').then(signedOut, signedOut)}>
            Sign out
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl border-2 border-primary p-3 font-medium">
          {error}
        </p>
      )}

      {auth === null && <p className="mt-4">Checking sign-in…</p>}
      {auth === false && <SignIn onSignedIn={() => setAuth(true)} />}

      {auth === true && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr] lg:items-start">
          <nav aria-label="Admin sections" className="flex flex-wrap gap-2 lg:sticky lg:top-24 lg:flex-col">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setView(tab.key)}
                aria-current={view === tab.key ? 'page' : undefined}
                className={`rounded-full px-4 py-2 text-left font-medium lg:rounded-xl ${
                  view === tab.key ? 'bg-primary text-cream' : 'bg-cream-light text-ink hover:bg-mustard-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
          <div className="min-w-0">
            {view === 'orders' && <OrdersPanel onSignedOut={signedOut} />}
            {view === 'security' && <SecurityPanel />}
            {section && (
              <ContentEditor
                key={section.key}
                section={section}
                value={content[section.key]}
                customized={Boolean(overrides[section.key])}
                onSaved={(value) => {
                  applyContent({ [section.key]: value })
                  setOverrides((current) => ({ ...current, [section.key]: value }))
                }}
                onReset={() => window.location.reload()}
              />
            )}
          </div>
        </div>
      )}
    </Section>
  )
}
