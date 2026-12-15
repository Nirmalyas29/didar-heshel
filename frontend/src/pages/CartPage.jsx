import { useRef, useState } from 'react'
import { Seo } from '@/components/common'
import Stepper from '@/components/order/Stepper'
import { Button, Container, Icon } from '@/components/ui'
import { SITE } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'
import { useContentVersion } from '@/lib/content'
import { cn } from '@/lib/cn'
import { indiaNow, money, priceItems, whatsappOrderMessage } from '@/lib/order'
import { placeOrder } from '@/lib/placeOrder'
import { whatsappUrl } from '@/lib/whatsapp'
import { apiClient } from '@/services'

const FIELDS = {
  name: ['Your name', { autoComplete: 'name' }],
  phone: ['Phone number', { type: 'tel', autoComplete: 'tel' }],
  address: ['Delivery address', { rows: 3, autoComplete: 'street-address' }],
  date: ['Preferred date', { type: 'date' }],
  time: ['Preferred time (India)', { type: 'time' }],
  instructions: ['Special instructions (optional)', { rows: 3, maxLength: 500 }],
}

// Form groups, in reading order. Each group is one block of the form.
const GROUPS = [
  { title: 'Your details', keys: ['name', 'phone'], cols: true },
  { title: 'Delivery', keys: ['address'] },
  { title: 'When would you like it?', keys: ['date', 'time'], cols: true },
  { title: 'Anything else', keys: ['instructions'] },
]

const STEPS = ['Review your dishes', 'Add your details', 'Send on WhatsApp']

const Eyebrow = ({ children }) => <p className="eyebrow">{children}</p>

export function Component() {
  useContentVersion()
  const { cart, clear } = useCart()
  const [values, setValues] = useState({ name: '', phone: '', address: '', date: '', time: '', instructions: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(null)
  const attempts = useRef({})
  const items = Object.entries(cart).map(([id, qty]) => ({ id, qty }))
  const priced = priceItems(items)
  const hasNumber = SITE.contact.whatsappNumber.replace(/\D/g, '') !== ''

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setFailure('')
    setErrors({})
    setBusy(true)
    let storage
    try { storage = window.sessionStorage } catch { /* blocked: retries are still remembered until the page closes */ }
    try {
      const result = await placeOrder({
        items,
        input: values,
        storage,
        memory: attempts.current,
        post: (body) => apiClient.post('/orders', body),
        // Runs only once the server has stored the order.
        onSaved: (order) => {
          const url = whatsappUrl(whatsappOrderMessage(order))
          setSaved({ id: order.id, url })
          clear()
          window.location.assign(url)
        },
      })
      if (result.errors) {
        setErrors(result.errors)
        form.elements[Object.keys(result.errors)[0]].focus()
      }
    } catch (error) {
      setErrors(error.data?.errors ?? {})
      setFailure(error.data?.message ?? 'We could not confirm that your order was saved. Check your connection and try again without changing your details; retrying will not create a duplicate.')
    } finally {
      setBusy(false)
    }
  }

  if (saved)
    return (
      <Container className="max-w-2xl py-16 text-center sm:py-24">
        <Seo title="Order saved" />
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest-100 text-secondary"><Icon name="check" className="h-8 w-8" /></span>
        <h1 className="mt-7 text-4xl font-medium sm:text-5xl">Order saved, not yet confirmed</h1>
        <p className="mt-4 text-lg">Your order ID is</p>
        <p className="mx-auto mt-2 inline-block border-2 border-double border-primary px-6 py-3 font-display text-3xl font-semibold tracking-wide break-all">{saved.id}</p>
        <p className="mx-auto mt-5 max-w-md text-lg text-cocoa-400">Press send in WhatsApp so we can confirm availability with you.</p>
        <Button href={saved.url} size="lg" variant="secondary" className="mt-8">
          <Icon name="whatsapp" /> Open WhatsApp
        </Button>
      </Container>
    )

  const empty = !items.length || !priced
  const submitLabel = busy ? 'Saving your order…' : 'Place Order on WhatsApp'
  // Shown beside whichever submit button is visible (summary on desktop, end of form on phones).
  const notices = (
    <>
      {!hasNumber && <p role="alert" className="font-medium text-primary">Online ordering is not open yet: our WhatsApp number has not been set up.</p>}
      {failure && <p role="alert" className="rounded-[0.25rem] border-2 border-primary p-3 font-medium">{failure}</p>}
    </>
  )

  const renderField = (key) => {
    const [label, props] = FIELDS[key]
    const Tag = props.rows ? 'textarea' : 'input'
    return (
      <label key={key} className="block min-w-0 font-medium">
        {label}
        <Tag
          {...props}
          name={key}
          value={values[key]}
          min={key === 'date' ? indiaNow().slice(0, 10) : undefined}
          onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
          aria-invalid={errors[key] ? true : undefined}
          className="mt-1.5 block w-full min-w-0 rounded-[0.25rem] border border-cocoa/25 bg-white px-4 py-3 font-normal transition-colors focus:border-primary aria-invalid:border-2 aria-invalid:border-primary"
        />
        {errors[key] && <span className="mt-1 block text-sm font-medium text-primary">{errors[key]}</span>}
      </label>
    )
  }

  return (
    <>
      <Seo title="Your order" />
      <section className="bg-alpona bg-surface">
        <Container className="py-10 sm:py-14">
          <Eyebrow>আপনার অর্ডার</Eyebrow>
          <h1 className="mt-3 text-5xl font-medium sm:text-6xl">Your order</h1>
          {!empty && (
            <ol className="mt-7 flex flex-wrap gap-x-8 gap-y-2 text-sm text-cocoa-400">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full border border-primary/60 text-xs font-semibold text-primary">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          )}
        </Container>
      </section>

      <Container className="pb-16 sm:pb-24">
        {empty ? (
          <div className="mx-auto max-w-md py-12 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream-deep text-primary"><Icon name="bag" className="h-8 w-8" /></span>
            <p className="mt-6 font-display text-3xl font-medium">Your cart is empty</p>
            <p className="mt-2 text-cocoa-400">Choose a few dishes from the menu and they will appear here.</p>
            <Button to={ROUTES.menu} size="lg" className="mt-7">Browse the menu</Button>
          </div>
        ) : (
          <div className="mt-2 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            {/* 1 — the dishes */}
            <section aria-labelledby="items-heading" className="lg:col-start-1 lg:row-start-1">
              <h2 id="items-heading" className="font-display text-3xl font-medium">Your dishes</h2>
              <fieldset disabled={busy} className="mt-4 min-w-0">
                <legend className="sr-only">Dishes in your order</legend>
                <ul className="divide-y divide-mustard/40 border-y border-mustard/40">
                  {priced.lines.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-5">
                      <div className="min-w-0 flex-1 basis-48">
                        <p lang="bn" className="font-bengali text-lg leading-snug text-primary">{l.nameBn}</p>
                        <p className="font-display text-2xl leading-tight font-semibold">{l.name}</p>
                        <p className="mt-1 text-sm text-cocoa-400">
                          {l.price == null ? 'Price to be confirmed' : `${money(l.price)} each`}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Stepper id={l.id} name={l.name} />
                        <p className={cn('w-20 text-right font-display text-xl font-semibold tabular-nums', l.price == null && 'text-sm font-normal text-cocoa-400 italic')}>
                          {l.price == null ? 'TBC' : money(l.price * l.qty)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </fieldset>
              <Button to={ROUTES.menu} variant="ghost" className="mt-3 -ml-4">
                <Icon name="plus" className="h-4 w-4" /> Add more dishes
              </Button>
            </section>

            {/* 2 — summary: after the dishes on phones, a sticky column beside the form on desktop */}
            <aside aria-labelledby="summary-heading" className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:sticky lg:top-24">
              <div className="rounded-card border border-mustard/50 bg-cream-light p-6 shadow-soft sm:p-8">
                <h2 id="summary-heading" className="font-display text-3xl font-medium">Order summary</h2>
                <dl className="mt-5 space-y-3">
                  <div className="flex justify-between gap-4 text-cocoa-400">
                    <dt>Dishes</dt>
                    <dd>{priced.lines.reduce((n, l) => n + l.qty, 0)}</dd>
                  </div>
                  <div className="rule-double flex items-baseline justify-between gap-4 pt-4">
                    <dt className="font-display text-2xl font-medium">Total</dt>
                    <dd className="font-display text-3xl font-semibold tabular-nums">{money(priced.total)}</dd>
                  </div>
                </dl>
                <ul className="mt-6 space-y-3 text-[0.95rem] text-cocoa-400">
                  <li className="flex gap-3"><Icon name="shield" className="mt-0.5 text-secondary" /><span>No payment is taken here.</span></li>
                  <li className="flex gap-3"><Icon name="whatsapp" className="mt-0.5 text-secondary" /><span>Your order is saved first, then WhatsApp opens. Press send there so we can confirm availability with you.</span></li>
                  <li className="flex gap-3"><Icon name="check" className="mt-0.5 text-secondary" /><span>Retrying after a lost connection will not create a duplicate order.</span></li>
                </ul>
                <div className="mt-6 hidden space-y-4 lg:block">{notices}</div>
                <Button type="submit" form="order-form" size="lg" variant="secondary" className="mt-4 hidden w-full lg:inline-flex" disabled={busy || !hasNumber}>
                  <Icon name="whatsapp" /> {submitLabel}
                </Button>
              </div>
            </aside>

            {/* 3 — the details form */}
            <form id="order-form" onSubmit={submit} noValidate aria-label="Order details" className="space-y-8 lg:col-start-1 lg:row-start-2">
              {GROUPS.map((g, i) => (
                <fieldset key={g.title} className="min-w-0 space-y-4">
                  <legend className="mb-1 flex items-center gap-3 font-display text-2xl font-medium">
                    <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-primary text-sm font-semibold text-cream">{i + 1}</span>
                    {g.title}
                  </legend>
                  <div className={cn('grid gap-4', g.cols && 'sm:grid-cols-2')}>{g.keys.map(renderField)}</div>
                </fieldset>
              ))}
              <div className="space-y-4 lg:hidden">{notices}</div>
              <Button type="submit" size="lg" variant="secondary" className="w-full lg:hidden" disabled={busy || !hasNumber}>
                <Icon name="whatsapp" /> {submitLabel}
              </Button>
              <p className="text-sm text-cocoa-400">We save these details to handle your order. No payment is taken here.</p>
            </form>
          </div>
        )}
      </Container>
    </>
  )
}
