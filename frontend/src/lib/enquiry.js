/** Catering enquiry rules and the (not yet connected) submission step. No imports, so it is easy to test. */

export const MESSAGE_LIMIT = 500

/** Today as YYYY-MM-DD in the visitor's own time zone (toISOString would give the UTC day). */
export function today(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Returns { field: message } for every problem; an empty object means the values are acceptable. */
export function validateEnquiry(v, now = new Date()) {
  const errors = {}
  if (v.name.trim().length < 2) errors.name = 'Enter your name.'

  const phone = v.phone.trim()
  const digits = phone.replace(/\D/g, '')
  if (!phone) errors.phone = 'Enter a phone number we can reach you on.'
  else if (!/^\+?[\d\s()-]+$/.test(phone) || digits.length < 10 || digits.length > 15)
    errors.phone = 'Enter a valid phone number with at least 10 digits.'

  if (!v.date) errors.date = 'Choose the event date. An expected date is fine.'
  else if (v.date < today(now)) errors.date = 'Choose today or a later date.'

  if (!v.occasion) errors.occasion = 'Choose the kind of occasion.'
  if (!/^\d+$/.test(v.guests.trim()) || Number(v.guests) < 1) errors.guests = 'Enter the number of guests as a whole number, 1 or more.'
  if (v.location.trim().length < 3) errors.location = 'Enter the area or address of the event.'
  if (v.message.length > MESSAGE_LIMIT) errors.message = `Keep the message within ${MESSAGE_LIMIT} characters.`
  return errors
}

/** Plain-text summary the visitor can send themselves on WhatsApp. */
export function enquiryText(v, occasionLabel) {
  return [
    'Catering enquiry for Didar Hensel',
    `Name: ${v.name.trim()}`,
    `Phone: ${v.phone.trim()}`,
    `Event date: ${v.date.split('-').reverse().join('/')}`,
    `Occasion: ${occasionLabel}`,
    `Guests: ${v.guests.trim()}`,
    `Location: ${v.location.trim()}`,
    v.message.trim() && `Message: ${v.message.trim()}`,
  ].filter(Boolean).join('\n')
}

/**
 * PLACEHOLDER: nothing is sent or stored. Replace the body with a real request when an endpoint exists,
 * return { delivered: true } only after the server confirms, and throw on failure.
 */
export async function submitEnquiry() {
  return { delivered: false }
}
