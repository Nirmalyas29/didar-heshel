import { useRef, useState } from 'react'
import { Seo } from '@/components/common'
import Stepper from '@/components/order/Stepper'
import { Button, Section } from '@/components/ui'
import { SITE } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { useCart } from '@/features/cart/CartContext'
import { indiaNow, money, priceItems, whatsappOrderMessage } from '@/lib/order'
import { placeOrder } from '@/lib/placeOrder'
import { whatsappUrl } from '@/lib/whatsapp'
import { apiClient } from '@/services'

const FIELDS = [
  ['name', 'Your name', { autoComplete: 'name' }],
  ['phone', 'Phone number', { type: 'tel', autoComplete: 'tel' }],
  ['address', 'Delivery address', { rows: 3, autoComplete: 'street-address' }],
  ['date', 'Preferred date', { type: 'date' }],
  ['time', 'Preferred time (India)', { type: 'time' }],
  ['instructions', 'Special instructions (optional)', { rows: 3, maxLength: 500 }],
]

export function Component() {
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
      <Section width="narrow" className="text-center">
        <Seo title="Order saved" />
        <h1 className="text-4xl font-semibold">Order saved, not yet confirmed</h1>
        <p className="mt-4 text-lg">Your order ID is <strong>{saved.id}</strong>. Press send in WhatsApp so we can confirm availability with you.</p>
        <Button href={saved.url} size="lg" variant="secondary" className="mt-8">Open WhatsApp</Button>
      </Section>
    )

  return (
    <Section className="py-10 sm:py-14 lg:py-16">
      <Seo title="Your order" />
      <h1 className="text-4xl font-semibold sm:text-5xl">Your order</h1>
      {!items.length || !priced ? (
        <>
          <p className="mt-4 text-lg">Your cart is empty.</p>
          <Button to={ROUTES.menu} className="mt-6">Browse the menu</Button>
        </>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <fieldset disabled={busy} className="min-w-0">
            <ul className="divide-y divide-mustard/40">
              {priced.lines.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-xl font-semibold">{l.name}</p>
                    <p className="text-cocoa-400">{l.price == null ? 'Price to be confirmed' : money(l.price * l.qty)}</p>
                  </div>
                  <Stepper id={l.id} name={l.name} />
                </li>
              ))}
            </ul>
            </fieldset>
            <p className="mt-4 border-t-4 border-double border-primary pt-4 text-2xl font-semibold">Total: {money(priced.total)}</p>
            <Button to={ROUTES.menu} variant="ghost" className="mt-3">Add more dishes</Button>
          </div>

          <form onSubmit={submit} noValidate className="space-y-4 rounded-card bg-cream-light p-5 shadow-soft ring-1 ring-mustard/40 sm:p-8">
            {FIELDS.map(([key, label, props]) => {
              const Tag = props.rows ? 'textarea' : 'input'
              return (
                <label key={key} className="block font-medium">
                  {label}
                  <Tag
                    {...props}
                    name={key}
                    value={values[key]}
                    min={key === 'date' ? indiaNow().slice(0, 10) : undefined}
                    onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                    aria-invalid={errors[key] ? true : undefined}
                    className="mt-1 block w-full min-w-0 rounded-xl border border-cocoa/30 bg-white px-4 py-3 font-normal aria-invalid:border-2 aria-invalid:border-primary"
                  />
                  {errors[key] && <span className="text-sm text-primary">{errors[key]}</span>}
                </label>
              )
            })}
            {!hasNumber && <p role="alert" className="font-medium text-primary">Online ordering is not open yet: our WhatsApp number has not been set up.</p>}
            {failure && <p role="alert" className="rounded-xl border-2 border-primary p-3 font-medium">{failure}</p>}
            <Button type="submit" size="lg" variant="secondary" className="w-full" disabled={busy || !hasNumber}>
              {busy ? 'Saving your order…' : 'Place Order on WhatsApp'}
            </Button>
            <p className="text-sm text-cocoa-400">We save these details to handle your order. No payment is taken here.</p>
          </form>
        </div>
      )}
    </Section>
  )
}
