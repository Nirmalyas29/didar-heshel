import { useCallback, useEffect, useRef, useState } from 'react'
import { Seo } from '@/components/common'
import { Button, Section } from '@/components/ui'
import { money, STATUSES } from '@/lib/order'
import { apiClient } from '@/services'

const box = 'min-w-0 rounded-xl border border-cocoa/30 bg-white px-3 py-2'
const when = (s) => new Date(s).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })

export function Component() {
  const [auth, setAuth] = useState(null) // null = checking
  const [error, setError] = useState('') // sign-in and order actions
  const [listError, setListError] = useState('') // kept apart so a list refresh cannot wipe an action error
  const [saving, setSaving] = useState(false)
  const [filters, setFilters] = useState({ q: '', status: '', from: '', to: '', page: 1 })
  const [list, setList] = useState({ orders: [] })
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(false)

  // Only the newest list and order requests may update the screen; slow replies are dropped.
  const latest = useRef({ list: 0, detail: 0 })
  const selected = useRef(null)

  const fail = useCallback((e, show = setError) => {
    if (e.status === 401) {
      latest.current.list++
      latest.current.detail++
      setAuth(false)
      setList({ orders: [] })
      setDetail(null)
      setLoading(false)
    } else show(e.message)
  }, [])

  const load = useCallback(async (f) => {
    const request = ++latest.current.list
    setLoading(true)
    setListError('')
    try {
      const data = await apiClient.get('/admin-orders', { params: f })
      if (request === latest.current.list) setList(data)
    } catch (e) {
      if (request !== latest.current.list) return
      setList({ orders: [] })
      fail(e, setListError)
    } finally {
      if (request === latest.current.list) setLoading(false)
    }
  }, [fail])

  useEffect(() => {
    apiClient.get('/admin-session').then(() => setAuth(true), (e) => { setAuth(false); if (e.status !== 401) setError(e.message) })
  }, [])
  useEffect(() => {
    if (!auth) return
    const timer = setTimeout(() => load(filters), 300)
    return () => clearTimeout(timer)
  }, [auth, filters, load])

  const open = async (id) => {
    selected.current = id
    const request = ++latest.current.detail
    try {
      const data = await apiClient.get('/admin-orders', { params: { id } })
      if (request === latest.current.detail) setDetail(data)
    } catch (e) {
      if (request === latest.current.detail) fail(e)
    }
  }
  const select = (id) => {
    setError('')
    open(id)
  }

  const signIn = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await apiClient.post('/admin-session', { password: e.target.elements.password.value })
      setAuth(true)
    } catch (err) { setError(err.message) }
  }
  const signOut = () => apiClient.delete('/admin-session').then(() => fail({ status: 401 }), fail)

  const changeStatus = async (status) => {
    const { id, status: from } = detail.order
    // Arrow keys alone can change a select, so ask before writing.
    if (!window.confirm(`Change ${id} from ${STATUSES[from]} to ${STATUSES[status]}?`)) return
    setError('')
    setSaving(true)
    try { await apiClient.patch('/admin-orders', { id, from, status }) }
    catch (e) { fail(e) }
    if (selected.current === id) await open(id)
    setSaving(false)
    load(filters)
  }
  const filter = (key) => ({ value: filters[key], onChange: (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 })) })
  const alert = [error, listError].filter(Boolean).map((message, i) => <p key={i} role="alert" className="my-4 rounded-xl border-2 border-primary p-3 font-medium">{message}</p>)

  return (
    <Section className="py-10 sm:py-12 lg:py-14" width="wide">
      <Seo title="Order management" />
      <meta name="robots" content="noindex" />
      <h1 className="text-4xl font-semibold">Order management</h1>
      {alert}
      {auth === null && <p className="mt-4">Checking sign-in…</p>}
      {auth === false && (
        <form onSubmit={signIn} className="mt-6 flex max-w-sm flex-col gap-3">
          <label className="font-medium">Admin password<input name="password" type="password" autoComplete="current-password" required className={`${box} mt-1 block w-full`} /></label>
          <Button type="submit">Sign in</Button>
        </form>
      )}
      {auth && (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.5fr_1fr_1fr_auto_auto] lg:items-end">
            <label>Customer, phone or order ID<input {...filter('q')} className={`${box} block w-full`} /></label>
            <label>Status
              <select {...filter('status')} className={`${box} block w-full`}>
                <option value="">All</option>
                {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>Placed from<input type="date" {...filter('from')} className={`${box} block w-full`} /></label>
            <label>Placed to<input type="date" {...filter('to')} className={`${box} block w-full`} /></label>
            <Button variant="outline" onClick={() => load(filters)}>Refresh</Button>
            <Button variant="ghost" onClick={signOut}>Sign out</Button>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div>
              {loading && <p role="status">Loading…</p>}
              {!loading && !listError && !list.orders.length && <p>No orders match.</p>}
              <ul className="space-y-3">
                {list.orders.map((o) => (
                  <li key={o.id}>
                    <button type="button" onClick={() => select(o.id)} aria-pressed={detail?.order.id === o.id} className="w-full rounded-xl border border-mustard/60 bg-cream-light p-4 text-left aria-pressed:border-2 aria-pressed:border-primary">
                      <span className="flex flex-wrap justify-between gap-2 font-semibold"><span>{o.id}</span><span className="text-primary">{STATUSES[o.status]}</span></span>
                      <span className="block break-words">{o.customer_name}, {o.phone}</span>
                      <span className="block text-sm text-cocoa-400">{when(o.created_at)}. Total: {money(o.total)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex gap-3">
                {filters.page > 1 && <Button variant="outline" onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Newer</Button>}
                {list.hasMore && <Button variant="outline" onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Older</Button>}
              </div>
            </div>
            {detail && (
              <article className="self-start rounded-card bg-cream-light p-5 break-words ring-1 ring-mustard/60">
                <h2 className="text-2xl font-semibold">{detail.order.id}</h2>
                <label className="mt-3 block font-medium">Status
                  <select value={detail.order.status} disabled={saving} onChange={(e) => changeStatus(e.target.value)} className={`${box} block w-full`}>
                    {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </label>
                <p className="mt-4">{detail.order.customer_name}<br /><a className="underline" href={`tel:${detail.order.phone}`}>{detail.order.phone}</a><br />{detail.order.address}</p>
                <p className="mt-3">Wanted on {detail.order.preferred_date} at {detail.order.preferred_time.slice(0, 5)}</p>
                <ul className="mt-3 border-y border-mustard/60 py-3">
                  {detail.order.items.map((l) => <li key={l.id}>{l.qty} x {l.name} ({l.price == null ? 'price to be confirmed' : money(l.price * l.qty)})</li>)}
                </ul>
                <p className="mt-2 font-semibold">Total: {money(detail.order.total)}</p>
                {detail.order.instructions && <p className="mt-2 whitespace-pre-wrap">{detail.order.instructions}</p>}
                <h3 className="mt-5 text-xl font-semibold">History</h3>
                <ol className="text-sm">
                  {detail.history.map((h, i) => <li key={i}>{when(h.created_at)}: {STATUSES[h.status]} (by {h.actor})</li>)}
                </ol>
              </article>
            )}
          </div>
        </>
      )}
    </Section>
  )
}
