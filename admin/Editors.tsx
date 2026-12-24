import { useEffect, useState, type FormEvent } from 'react'
import { api, messageOf } from './api'

export function Editors({ user }: { user: string }) {
  const [emails, setEmails] = useState<string[]>([])
  const [note, setNote] = useState('')
  const attempt = async (work: () => Promise<string>) => {
    try {
      setNote(await work())
    } catch (e) {
      setNote(messageOf(e))
    }
  }
  useEffect(() => {
    api.users().then(setEmails, (e: unknown) => setNote(messageOf(e)))
  }, [])

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    void attempt(async () => {
      setEmails(await api.addUser(String(data.get('email')), String(data.get('password'))))
      form.reset()
      return 'Editor added. Send them the password; they can change it here.'
    })
  }
  const change = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    void attempt(async () => {
      await api.password(String(data.get('current')), String(data.get('password')))
      form.reset()
      return 'Password changed.'
    })
  }
  const remove = (email: string) => {
    if (!confirm(`Remove ${email}? They are signed out at once.`)) return
    void attempt(async () => {
      setEmails(await api.removeUser(email))
      return `${email} removed.`
    })
  }

  return (
    <>
      <header className="bar"><h1>Editors</h1></header>
      <p className="note" role="status">{note}</p>
      <ul className="rows">
        {emails.map((e) => (
          <li key={e}>
            <span className="grow">{e}</span>
            {e === user ? <small>You</small> : <button type="button" onClick={() => remove(e)}>Remove</button>}
          </li>
        ))}
      </ul>
      <div className="pair">
        <form className="panel" onSubmit={add}>
          <h2>Add an editor</h2>
          <label>Email<input name="email" type="email" required autoComplete="off" /></label>
          <label>First password<input name="password" type="password" required minLength={10} autoComplete="new-password" /></label>
          <button className="primary">Add editor</button>
        </form>
        <form className="panel" onSubmit={change}>
          <h2>Change your password</h2>
          <label>Current password<input name="current" type="password" required autoComplete="current-password" /></label>
          <label>New password<input name="password" type="password" required minLength={10} autoComplete="new-password" /></label>
          <button className="primary">Change password</button>
        </form>
      </div>
    </>
  )
}
