import type { CSSProperties, FormEvent } from 'react'
import { EMAIL, socials } from '../content/site'
import { ArrowUpRight } from './icons'

/** Opens the visitor's mail app with the form fields filled in. No backend. */
function sendByMail(e: FormEvent<HTMLFormElement>) {
  e.preventDefault()
  const data = new FormData(e.currentTarget)
  const v = (name: string) => String(data.get(name) ?? '').trim()
  const body = [`Name: ${v('name')}`, `Company: ${v('company')}`, `Email: ${v('email')}`, `Phone: ${v('phone')}`].join('\n')
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(v('subject') || 'Project inquiry')}&body=${encodeURIComponent(body)}`
}

export function ContactFooter() {
  return (
    <footer className="foot sec" id="contact" aria-labelledby="v6-ct">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-side" data-rv="">
            <p className="label">Say hello</p>
            <h2 className="foot-h" id="v6-ct">
              Request a Personalized Strategy<em>.</em>
            </h2>
            <p>For project inquiries only:</p>
            <a className="foot-mail" href={`mailto:${EMAIL}`}>
              <span>{EMAIL}</span>
            </a>
          </div>
          <form
            className="form"
            data-rv=""
            style={{ '--rd': '.1s' } as CSSProperties}
            aria-label="Request a personalized strategy"
            onSubmit={sendByMail}
          >
            <div className="field">
              <label htmlFor="v6-name">Name (required)</label>
              <input id="v6-name" name="name" type="text" autoComplete="name" required />
            </div>
            <div className="field">
              <label htmlFor="v6-company">Company (required)</label>
              <input id="v6-company" name="company" type="text" autoComplete="organization" required />
            </div>
            <div className="field">
              <label htmlFor="v6-email">Email (required)</label>
              <input id="v6-email" name="email" type="email" autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="v6-phone">Phone</label>
              <input id="v6-phone" name="phone" type="tel" autoComplete="tel" />
            </div>
            <div className="field full">
              <label htmlFor="v6-subject">Subject</label>
              <input id="v6-subject" name="subject" type="text" />
            </div>
            <div className="form-foot">
              <button className="btn btn-ivory" type="submit">
                Get in touch <ArrowUpRight />
              </button>
              <p>Opens your mail app with these details filled in.</p>
            </div>
          </form>
        </div>
        <div className="foot-base">
          <p>India</p>
          <ul>
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p>© 2026 Rainbow Media House. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
