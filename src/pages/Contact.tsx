import { useState, type FormEvent } from 'react'
import { Mast } from '../components/Mast'
import { external } from '../content/link'
import type { Content } from '../content/schema'
import type { PropsOf } from '../site/view'

/** Opens the visitor's mail app with the form fields filled in. No backend. */
function sendByMail(form: HTMLFormElement, to: string) {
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
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export function Contact({ contactPage, site }: PropsOf<'contact'> & { site: Content['site'] }) {
  const { top, formHeading, form, careers } = contactPage
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    sendByMail(e.currentTarget, site.email)
    setSent(true)
  }

  return (
    <>
      <Mast {...top} />
      <section className="cols" aria-labelledby="hq">
        <div>
          <h2 id="hq">{formHeading}</h2>
          <a className="mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
        <form onSubmit={submit}>
          <label>
            {form.name}
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            {form.company}
            <input name="company" autoComplete="organization" required />
          </label>
          <label>
            {form.email}
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            {form.phone}
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
          <label className="wide">
            {form.message}
            <textarea name="msg" rows={3} />
          </label>
          <button className="btn solid" type="submit">
            {form.button}
          </button>
          <p id="sent" role="status">
            {sent ? `${form.sent} ${site.email}.` : form.note}
          </p>
        </form>
        <div className="careers">
          <p>{careers.heading}</p>
          <a className="btn" href={careers.button.href} {...external(careers.button.href)}>
            {careers.button.label}
          </a>
        </div>
      </section>
    </>
  )
}
