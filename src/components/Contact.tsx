import { useState, type FormEvent } from 'react'
import { contactIntro, EMAIL, headings, SITE_NAME, socials } from '../content/site'

/** Opens the visitor's mail app with the form fields filled in. No backend. */
function sendByMail(form: HTMLFormElement) {
  const data = new FormData(form)
  const v = (name: string) => String(data.get(name))
  const body = [
    `Name: ${v('name')}`,
    `Company: ${v('company')}`,
    `Email: ${v('email')}`,
    `Phone: ${v('phone') || '-'}`,
    '',
    v('msg'),
  ].join('\n')
  const subject = `Project enquiry from ${v('company')}`
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    sendByMail(e.currentTarget)
    setSent(true)
  }

  return (
    <footer id="contact" aria-labelledby="hq">
      <div className="cols">
        <div>
          <h2 id="hq">{headings.contact}</h2>
          <p>{contactIntro}</p>
          <a className="mail" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
        </div>
        <form onSubmit={submit}>
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Company
            <input name="company" autoComplete="organization" required />
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Phone (optional)
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
          <label className="wide">
            What are you working on? (optional)
            <textarea name="msg" rows={3} />
          </label>
          <button className="btn solid" type="submit">
            Get in touch
          </button>
          <p id="sent" role="status">
            {sent
              ? `If your mail app did not open, write to ${EMAIL}.`
              : 'This opens your mail app with the details filled in.'}
          </p>
        </form>
      </div>
      <div className="base">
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
        <p>© 2026 {SITE_NAME}. All rights reserved.</p>
      </div>
    </footer>
  )
}
