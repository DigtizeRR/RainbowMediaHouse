import { useState, type FormEvent } from 'react'
import { Mast } from '../components/Mast'
import { external } from '../content/link'
import type { Content } from '../content/schema'
import type { PropsOf } from '../site/view'

export function Contact({ contactPage, site }: PropsOf<'contact'> & { site: Content['site'] }) {
  const { top, formHeading, form, careers } = contactPage
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === 'sending') return
    const el = e.currentTarget
    setState('sending')
    try {
      const body = JSON.stringify(Object.fromEntries(new FormData(el)))
      const res = await fetch('/api/contact', { method: 'POST', body })
      if (!res.ok) throw new Error(res.statusText)
      el.reset()
      setState('sent')
    } catch {
      // The answers stay in the form.
      setState('failed')
    }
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
            <input name="name" maxLength={100} autoComplete="name" required />
          </label>
          <label>
            {form.company}
            <input name="company" maxLength={100} autoComplete="organization" required />
          </label>
          <label>
            {form.email}
            <input name="email" maxLength={200} type="email" autoComplete="email" required />
          </label>
          <label>
            {form.phone}
            <input name="phone" maxLength={50} type="tel" autoComplete="tel" />
          </label>
          <label className="wide">
            {form.message}
            <textarea name="msg" maxLength={5000} rows={3} />
          </label>
          {/* Trap for robots; people never see it. */}
          <label hidden>
            Homepage
            <input name="homepage" tabIndex={-1} autoComplete="off" />
          </label>
          <button className="btn solid" type="submit" aria-disabled={state === 'sending'}>
            {form.button}
          </button>
          <p id="sent" role="status">
            {state === 'sent' ? form.sent : state === 'failed' ? `${form.failed} ${site.email}.` : form.note}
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
