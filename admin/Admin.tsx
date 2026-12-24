import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react'
import { isDocId, schema, type DocId } from '../src/content/schema'
import { api, messageOf } from './api'
import { DocEditor } from './DocEditor'
import { Editors } from './Editors'
import { MediaLibrary } from './Media'

const GROUPS: { label: string; ids: DocId[] }[] = [
  { label: 'Content', ids: ['posts', 'projects', 'services', 'clients', 'testimonials', 'faqs', 'process'] },
  { label: 'Pages', ids: ['home', 'about', 'servicesPage', 'workPage', 'clientsPage', 'blogPage', 'faqPage', 'contactPage', 'notFound'] },
]

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}
const readHash = () => window.location.hash.slice(1)

function SignIn({ setup, onDone }: { setup: boolean; onDone: (user: string) => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const v = (name: string) => String(data.get(name))
    setBusy(true)
    try {
      const { user } = setup ? await api.setUp(v('code'), v('email'), v('password')) : await api.login(v('email'), v('password'))
      onDone(user)
    } catch (e) {
      setError(messageOf(e))
      setBusy(false)
    }
  }
  return (
    <main className="signin">
      <form onSubmit={submit}>
        <img src="/uploads/brand/logo.webp" alt="Rainbow Media House" width="90" height="120" />
        <h1>{setup ? 'Create the first editor' : 'Sign in'}</h1>
        {setup && (
          <label>
            Setup code
            <input name="code" required autoComplete="off" />
            <small>Printed when the server starts, and saved in the file setup-code.txt in its data folder.</small>
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" required autoComplete="username" />
        </label>
        <label>
          Password
          <input name="password" type="password" required minLength={setup ? 10 : undefined} autoComplete={setup ? 'new-password' : 'current-password'} />
          {setup && <small>At least 10 characters.</small>}
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{setup ? 'Create editor' : 'Sign in'}</button>
      </form>
    </main>
  )
}

export function Admin() {
  const [session, setSession] = useState<{ user: string | null; setup: boolean }>()
  const [error, setError] = useState('')
  const [menu, setMenu] = useState(false)
  const hash = useSyncExternalStore(subscribe, readHash)
  const [section, item] = (hash || 'posts').split('/')

  useEffect(() => {
    api.session().then(setSession, (e: unknown) => setError(messageOf(e)))
  }, [])

  if (error) return <p className="error" role="alert">{error}</p>
  if (!session) return null
  const { user } = session
  if (!user) return <SignIn setup={session.setup} onDone={(user) => setSession({ user, setup: false })} />

  const signOut = async () => {
    await api.logout()
    setSession({ user: null, setup: false })
  }
  const entry = (id: string, label: string) => (
    <a key={id} href={`#${id}`} aria-current={section === id ? 'page' : undefined} onClick={() => setMenu(false)}>
      {label}
    </a>
  )

  return (
    <div className="shell">
      <aside className={menu ? 'open' : undefined}>
        <a className="brand" href="/" target="_blank" rel="noopener">
          <img src="/uploads/brand/logo.webp" alt="" width="42" height="56" />
          <span>View site</span>
        </a>
        <button type="button" className="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
        <nav aria-label="Content">
          {GROUPS.map((g) => (
            <div key={g.label}>
              <h2>{g.label}</h2>
              {g.ids.map((id) => entry(id, schema[id].label))}
            </div>
          ))}
          <div>
            <h2>Site</h2>
            {entry('site', schema.site.label)}
            {entry('media', 'Media')}
            {entry('editors', 'Editors')}
          </div>
        </nav>
        <div className="me">
          <span title={user}>{user}</span>
          <button type="button" onClick={() => void signOut()}>Sign out</button>
        </div>
      </aside>
      <main>
        {section === 'media' ? (
          <>
            <header className="bar"><h1>Media</h1></header>
            <MediaLibrary />
          </>
        ) : section === 'editors' ? (
          <Editors user={user} />
        ) : isDocId(section) ? (
          <DocEditor key={section} id={section} item={item === undefined ? undefined : Number(item)} />
        ) : (
          <p>Nothing here.</p>
        )}
      </main>
    </div>
  )
}
