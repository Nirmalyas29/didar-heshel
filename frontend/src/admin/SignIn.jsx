import { useState } from 'react'
import { Button } from '@/components/ui'
import { apiClient } from '@/services'

const box = 'mt-1 block w-full rounded-xl border border-cocoa/30 bg-white px-3 py-2'

/** Sign-in, and the recovery-code reset that stands in for an emailed link. */
export default function SignIn({ onSignedIn }) {
  const [mode, setMode] = useState('signin')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  const signIn = async (event) => {
    event.preventDefault()
    setError('')
    setNote('')
    setBusy(true)
    try {
      await apiClient.post('/admin-session', {
        id: event.target.elements.id.value,
        password: event.target.elements.password.value,
      })
      onSignedIn()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const reset = async (event) => {
    event.preventDefault()
    setError('')
    setNote('')
    const { recoveryCode, newPassword, confirm } = event.target.elements
    if (newPassword.value !== confirm.value) {
      setError('The two passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const data = await apiClient.post('/admin-reset', { recoveryCode: recoveryCode.value, newPassword: newPassword.value })
      setMode('signin')
      setNote(data?.message ?? 'Password changed. Sign in with the new password.')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto mt-8 max-w-md">
      <h2 className="text-2xl font-semibold">{mode === 'signin' ? 'Sign in' : 'Reset your password'}</h2>
      <p className="mt-1 text-cocoa-400">
        {mode === 'signin'
          ? 'Use the admin user id and password.'
          : 'Enter the recovery code kept in your hosting settings, then choose a new password.'}
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl border-2 border-primary p-3 font-medium">{error}</p>}
      {note && <p role="status" className="mt-4 rounded-xl border border-forest/40 p-3 font-medium">{note}</p>}

      {mode === 'signin' ? (
        <form onSubmit={signIn} className="mt-5 flex flex-col gap-3">
          <label className="block">
            <span className="font-medium">User id</span>
            <input name="id" autoComplete="username" required className={box} />
          </label>
          <label className="block">
            <span className="font-medium">Password</span>
            <input name="password" type="password" autoComplete="current-password" required className={box} />
          </label>
          <Button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
          <button type="button" onClick={() => { setMode('reset'); setError(''); setNote('') }} className="self-start text-sm font-medium text-primary underline">
            Forgot password?
          </button>
        </form>
      ) : (
        <form onSubmit={reset} className="mt-5 flex flex-col gap-3">
          <label className="block">
            <span className="font-medium">Recovery code</span>
            <input name="recoveryCode" type="password" autoComplete="off" required className={box} />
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
            {busy ? 'Saving…' : 'Set new password'}
          </Button>
          <button type="button" onClick={() => { setMode('signin'); setError('') }} className="self-start text-sm font-medium text-primary underline">
            Back to sign in
          </button>
        </form>
      )}
    </div>
  )
}
