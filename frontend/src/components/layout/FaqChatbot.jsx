import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CONTACT } from '@/content/contact'
import { SITE } from '@/config/site'
import { ROUTES } from '@/constants/routes'
import { answerFor, suggestions } from '@/lib/faqBot'
import { whatsappUrl } from '@/lib/whatsapp'

/*
 * A small FAQ helper pinned to the bottom-right corner. It answers from the questions saved in the admin
 * panel ("Contact page" > Common questions) and the contact details saved under "Contact & footer", so
 * editing those there changes what the bot says. Anything it cannot answer is passed on to WhatsApp.
 */
const GREETING = { from: 'bot', text: 'Namaskar! Ask me a question about Didar Hensel, or tap one below.' }

const actionClass =
  'inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-cream transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard'

export default function FaqChatbot({ raised = false }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([GREETING])
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const inputRef = useRef(null)
  const endRef = useRef(null)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, thinking, open])

  const quick = suggestions(CONTACT.faqs ?? [])

  function ask(question) {
    const q = question.trim().slice(0, 200)
    if (!q || thinking) return
    setMessages((m) => [...m, { from: 'you', text: q }])
    setText('')
    setThinking(true)
    timer.current = setTimeout(() => {
      const reply = answerFor(q, { faqs: CONTACT.faqs ?? [], contact: SITE.contact })
      setMessages((m) => [...m, { from: 'bot', ...reply, asked: q }])
      setThinking(false)
    }, 350)
  }

  return (
    <div
      className={`fixed right-4 z-40 flex flex-col items-end gap-3 ${raised ? 'bottom-24' : 'bottom-5'}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) setOpen(false)
      }}
    >
      {open && (
        <section
          role="dialog"
          aria-label="Ask Didar Hensel"
          className="flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-mustard/50 bg-cream shadow-lifted"
        >
          <header className="flex items-center justify-between gap-3 bg-secondary px-4 py-3 text-cream">
            <div>
              <p className="font-semibold">Ask Didar Hensel</p>
              <p lang="bn" className="font-bengali text-sm text-mustard-300">
                প্রশ্নোত্তর
              </p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-1.5 hover:bg-cream/15 focus-visible:outline-2 focus-visible:outline-mustard">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div role="log" aria-live="polite" className="max-h-[min(22rem,50vh)] space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.from === 'you' ? 'flex justify-end' : 'flex justify-start'}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[0.95rem] leading-snug ${m.from === 'you' ? 'rounded-br-sm bg-primary text-cream' : 'rounded-bl-sm bg-white text-cocoa'}`}>
                  <p>{m.text}</p>
                  {m.action === 'whatsapp' && (
                    <a href={whatsappUrl(`Hello Didar Hensel, I have a question: ${m.asked ?? ''}`)} target="_blank" rel="noopener noreferrer" className={`${actionClass} mt-2`}>
                      Ask on WhatsApp
                    </a>
                  )}
                  {m.action === 'menu' && (
                    <Link to={ROUTES.menu} onClick={() => setOpen(false)} className={`${actionClass} mt-2`}>
                      Open the menu
                    </Link>
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <p className="text-sm text-cocoa/60" role="status">
                Typing…
              </p>
            )}
            <div ref={endRef} />
          </div>

          {quick.length > 0 && (
            <div className="flex max-h-28 flex-wrap gap-2 overflow-y-auto border-t border-mustard/30 px-4 py-3">
              {quick.map((q) => (
                <button key={q} type="button" disabled={thinking} onClick={() => ask(q)} className="rounded-full border border-primary/40 px-3 py-1 text-left text-sm text-primary hover:bg-primary hover:text-cream disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-mustard">
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            className="flex gap-2 border-t border-mustard/30 p-3"
            onSubmit={(e) => {
              e.preventDefault()
              ask(text)
            }}
          >
            <input
              ref={inputRef}
              value={text}
              maxLength={200}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your question…"
              aria-label="Type your question"
              className="min-w-0 flex-1 rounded-full border border-cocoa/30 bg-white px-4 py-2"
            />
            <button type="submit" disabled={thinking || !text.trim()} className={`${actionClass} disabled:opacity-50`}>
              Send
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close chat' : 'Open chat: ask a question'}
        className="flex size-14 items-center justify-center rounded-full bg-primary text-cream shadow-lifted transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard motion-reduce:transition-none"
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />}
        </svg>
      </button>
    </div>
  )
}
