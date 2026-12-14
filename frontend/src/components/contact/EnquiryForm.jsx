import { useEffect, useRef, useState } from 'react'
import { Button, WhatsAppButton } from '@/components/ui'
import { SITE } from '@/config/site'
import { CONTACT } from '@/content/contact'
import { cn } from '@/lib/cn'
import { enquiryText, MESSAGE_LIMIT, submitEnquiry, today, validateEnquiry } from '@/lib/enquiry'

const EMPTY = { name: '', phone: '', date: '', occasion: '', guests: '', location: '', message: '' }
const ORDER = Object.keys(EMPTY)
const input = 'mt-1 block w-full min-w-0 rounded-[0.25rem] border border-cocoa/25 bg-white px-4 py-3 text-base transition-colors focus:border-primary aria-invalid:border-2 aria-invalid:border-primary'

function Field({ id, label, error, hint, className, children }) {
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={`enq-${id}`} className="font-medium">{label}</label>
      {children({
        id: `enq-${id}`,
        name: id,
        className: input,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? `enq-${id}-note` : undefined,
      })}
      {(error || hint) && (
        <p id={`enq-${id}-note`} className={cn('mt-1 text-sm', error ? 'font-medium text-primary' : 'text-cocoa-400')}>{error ?? hint}</p>
      )}
    </div>
  )
}

export default function EnquiryForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | checking | ready | sent | failed
  const formRef = useRef(null)
  const resultRef = useRef(null)
  const done = status === 'ready' || status === 'sent'
  const hasNumber = SITE.contact.whatsappNumber.replace(/\D/g, '') !== ''

  useEffect(() => {
    if (status === 'ready' || status === 'sent' || status === 'failed') resultRef.current?.focus()
  }, [status])

  const change = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    setErrors(({ [name]: _cleared, ...rest }) => rest)
    setStatus('idle')
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validateEnquiry(values)
    setErrors(found)
    const first = ORDER.find((key) => found[key])
    if (first) {
      setStatus('idle')
      formRef.current.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('checking')
    try {
      const { delivered } = await submitEnquiry(values)
      setStatus(delivered ? 'sent' : 'ready')
    } catch {
      setStatus('failed')
    }
  }

  const bind = (name) => ({ value: values[name], onChange: change })
  const occasion = CONTACT.occasions.find((o) => o.id === values.occasion)
  const count = Object.keys(errors).length

  if (done) {
    return (
      <div ref={resultRef} tabIndex={-1} className="text-center">
        <h3 className="text-3xl font-medium">{status === 'sent' ? 'Enquiry sent' : 'Your enquiry has not been sent yet'}</h3>
        <p className="mt-3 text-lg">
          {status === 'sent'
            ? 'We will confirm details and availability with you personally.'
            : hasNumber
              ? 'Your details are complete. Send them to us on WhatsApp to finish.'
              : 'Your details are complete, but online enquiries are not connected yet, so we have not received them.'}
        </p>
        <pre className="mt-6 rounded-[0.25rem] border border-mustard/60 bg-white p-4 text-left font-sans text-base break-words whitespace-pre-wrap">
          {enquiryText(values, occasion.label)}
        </pre>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {status === 'ready' && hasNumber && (
            <WhatsAppButton message={enquiryText(values, occasion.label)}>Send on WhatsApp</WhatsAppButton>
          )}
          <Button variant="outline" onClick={() => setStatus('idle')}>Edit details</Button>
        </div>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-label="Catering enquiry">
      {count > 0 && (
        <p role="alert" className="mb-6 rounded-[0.25rem] border-2 border-primary bg-terracotta-50 px-4 py-3 font-medium">
          Please correct {count === 1 ? '1 detail' : `${count} details`} below.
        </p>
      )}
      {status === 'failed' && (
        <p ref={resultRef} tabIndex={-1} role="alert" className="mb-6 rounded-[0.25rem] border-2 border-primary bg-terracotta-50 px-4 py-3 font-medium">
          Your enquiry could not be sent. Your details are still here, so please try again or use WhatsApp.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name}>
          {(p) => <input {...p} {...bind('name')} autoComplete="name" required />}
        </Field>
        <Field id="phone" label="Phone number" error={errors.phone}>
          {(p) => <input {...p} {...bind('phone')} type="tel" autoComplete="tel" required />}
        </Field>
        <Field id="date" label="Event date" error={errors.date}>
          {(p) => <input {...p} {...bind('date')} type="date" min={today()} required />}
        </Field>
        <Field id="guests" label="Number of guests" error={errors.guests} hint="An estimate is fine.">
          {(p) => <input {...p} {...bind('guests')} inputMode="numeric" required />}
        </Field>

        <fieldset className="min-w-0 sm:col-span-2" aria-describedby={errors.occasion ? 'enq-occasion-note' : undefined}>
          <legend className="font-medium">Occasion</legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {CONTACT.occasions.map((o) => (
              <label
                key={o.id}
                className="flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-t-[1.75rem] rounded-b-[0.25rem] border border-mustard/70 bg-white transition-colors hover:border-primary px-2 py-3 text-center leading-snug last:col-span-2 has-checked:border-primary has-checked:bg-primary has-checked:text-cream has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-mustard-dark sm:last:col-span-1"
              >
                <input type="radio" name="occasion" value={o.id} checked={values.occasion === o.id} onChange={change} className="sr-only" />
                <span lang="bn" className="font-bengali text-xl">{o.bn}</span>
                <span className="text-sm font-medium">{o.label}</span>
              </label>
            ))}
          </div>
          {errors.occasion && <p id="enq-occasion-note" className="mt-1 text-sm font-medium text-primary">{errors.occasion}</p>}
        </fieldset>

        <Field id="location" label="Event location" error={errors.location} className="sm:col-span-2">
          {(p) => <input {...p} {...bind('location')} autoComplete="street-address" required />}
        </Field>
        <Field id="message" label="Message (optional)" error={errors.message} hint={`Dishes you would like, allergies, timing. ${values.message.length}/${MESSAGE_LIMIT}`} className="sm:col-span-2">
          {(p) => <textarea {...p} {...bind('message')} rows={4} maxLength={MESSAGE_LIMIT} />}
        </Field>
      </div>

      <Button type="submit" size="lg" className="mt-7 w-full" disabled={status === 'checking'}>
        {status === 'checking' ? 'Checking…' : 'Check my enquiry'}
      </Button>
      <p className="mt-3 text-center text-sm text-cocoa-400">This form does not send or save anything yet.</p>
    </form>
  )
}
