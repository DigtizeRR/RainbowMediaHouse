import { useCallback, useEffect, useRef, useState } from 'react'
import type { Field, ListField, Problem } from '../src/content/fields'
import { schema, type DocId } from '../src/content/schema'
import { api, ApiError, messageOf, type Doc } from './api'
import { entryTitle, move, newEntry, Problems } from './entries'
import { FieldEditor, GroupEditor } from './Fields'

const PAGE_OF: Partial<Record<DocId, string>> = {
  about: '/about/', servicesPage: '/services/', process: '/services/', workPage: '/work/', clientsPage: '/clients/',
  clients: '/clients/', blogPage: '/blog/', faqPage: '/faqs/', faqs: '/faqs/', contactPage: '/contact/', notFound: '/404/',
}
const SECTION_OF: Partial<Record<DocId, string>> = { services: 'services', projects: 'work', posts: 'blog' }

type Entry = Record<string, unknown>

function previewPath(id: DocId, entry: Entry | undefined) {
  const section = SECTION_OF[id]
  if (section) return entry ? `/${section}/${String(entry.slug)}/` : `/${section}/`
  return PAGE_OF[id] ?? '/'
}

function Preview({ id, value, path, onClose }: { id: DocId; value: unknown; path: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [html, setHtml] = useState('')
  const [phone, setPhone] = useState(false)
  useEffect(() => {
    ref.current!.showModal()
    api.preview(id, value, path).then((r) => setHtml(r.html), (e: unknown) => setHtml(messageOf(e)))
  }, [id, value, path])
  return (
    <dialog ref={ref} className="preview" onClose={onClose}>
      <header className="bar">
        <h1>Preview</h1>
        <span className="grow">Not saved. {path}</span>
        <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>Desktop</button>
        <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      {html && <iframe title="Page preview" srcDoc={html} className={phone ? 'phone' : undefined} />}
    </dialog>
  )
}

function History({ id, onPick, onClose }: { id: DocId; onPick: (value: unknown) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [items, setItems] = useState<{ at: number; by: string }[]>()
  const [error, setError] = useState('')
  const fail = (e: unknown) => setError(messageOf(e))
  useEffect(() => {
    ref.current!.showModal()
    api.history(id).then(setItems, fail)
  }, [id])
  return (
    <dialog ref={ref} className="history" onClose={onClose}>
      <header className="bar">
        <h1>Earlier versions</h1>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      {error && <p className="error" role="alert">{error}</p>}
      {items?.length === 0 && <p>No earlier versions yet. Every save keeps the version it replaces.</p>}
      <ul className="rows">
        {items?.map(({ at, by }) => (
          <li key={at}>
            <span className="grow">Before {by} saved on {new Date(at).toLocaleString()}</span>
            <button type="button" onClick={() => void api.version(id, at).then((v) => onPick(v.value), fail)}>Load</button>
          </li>
        ))}
      </ul>
    </dialog>
  )
}

function EntryList({ id, field, value, onChange }: { id: DocId; field: ListField; value: unknown[]; onChange: (v: unknown[]) => void }) {
  const [search, setSearch] = useState('')
  const [dragged, setDragged] = useState<number>()
  const [target, setTarget] = useState<number>()
  const drop = () => {
    if (dragged !== undefined && target !== undefined && dragged !== target) onChange(move(value, dragged, target))
    setDragged(undefined)
    setTarget(undefined)
  }
  const add = () => {
    onChange([newEntry(field), ...value])
    window.location.hash = `${id}/0`
  }
  return (
    <>
      <div className="tools">
        <button type="button" className="primary" onClick={add}>New {field.item}</button>
        <input type="search" placeholder="Search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        {field.hint && <small>{field.hint}</small>}
      </div>
      <ul className="rows">
        {value.map((entry, i) => {
          const name = entryTitle(field, entry, i)
          if (!name.toLowerCase().includes(search.toLowerCase())) return null
          const { cover, logo, picture, published } = entry as { cover?: { src: string }; logo?: { src: string }; picture?: { src: string }; published?: boolean }
          const image = (cover ?? logo ?? picture)?.src
          return (
            <li
              key={i}
              className={target === i && dragged !== i ? 'target' : undefined}
              draggable={!search}
              onDragStart={() => setDragged(i)}
              onDragOver={(e) => { e.preventDefault(); setTarget(i) }}
              onDrop={drop}
              onDragEnd={drop}
            >
              <span className="grip" aria-hidden="true">⠿</span>
              {(cover ?? logo ?? picture) && (image ? <img src={image} alt="" loading="lazy" /> : <span className="blank" />)}
              <a className="grow" href={`#${id}/${i}`}>{name}</a>
              {published === false && <span className="draft">Draft</span>}
              <button type="button" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>↑</button>
              <button type="button" aria-label={`Move ${name} down`} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))}>↓</button>
              <button type="button" aria-label={`Delete ${name}`} onClick={() => confirm(`Delete “${name}”? It leaves the site when you save.`) && onChange(value.toSpliced(i, 1))}>Delete</button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** Edits one document: a page, or a list whose entries open one at a time (`item`). */
export function DocEditor({ id, item }: { id: DocId; item: number | undefined }) {
  const field: Field = schema[id]
  const [saved, setSaved] = useState<Doc>()
  const [value, setValue] = useState<unknown>()
  const [status, setStatus] = useState('')
  const [problems, setProblems] = useState<Problem[]>([])
  const [dialog, setDialog] = useState<'preview' | 'history'>()
  const [busy, setBusy] = useState(false)
  const dirty = !!saved && saved.value !== value

  const load = useCallback(() => {
    api.doc(id).then((doc) => {
      setSaved(doc)
      setValue(doc.value)
      setProblems([])
    }, (e: unknown) => setStatus(messageOf(e)))
  }, [id])
  useEffect(load, [load])

  const edit = (next: unknown) => {
    setValue(next)
    setStatus('')
  }

  const save = useCallback(async () => {
    if (!saved || busy) return
    setBusy(true)
    try {
      const doc = await api.save(id, { value, rev: saved.rev })
      setSaved(doc)
      setValue(doc.value)
      setProblems([])
      setStatus('Saved')
    } catch (e) {
      setStatus(messageOf(e))
      setProblems(e instanceof ApiError ? e.problems : [])
    }
    setBusy(false)
  }, [id, value, saved, busy])

  // Unsaved work: ask before leaving for another section, another page, or closing the tab.
  useEffect(() => {
    if (!dirty) return
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest('a')
      if (!link || link.target || link.hash === `#${id}` || link.hash.startsWith(`#${id}/`)) return
      if (!confirm('Leave without saving your changes?')) e.preventDefault()
    }
    window.addEventListener('beforeunload', onUnload)
    window.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onUnload)
      window.removeEventListener('click', onClick, true)
    }
  }, [dirty, id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 's' || !(e.metaKey || e.ctrlKey)) return
      e.preventDefault()
      if (dirty) void save()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dirty, save])

  if (value === undefined) return <p role="status">{status}</p>

  const list = field.kind === 'list' ? field : undefined
  const entries = value as Entry[]
  const entry = list && item !== undefined ? entries[item] : undefined
  // Without an address there is no page to show yet.
  const preview = () => (entry?.slug === '' ? setStatus('Add a name first, then preview.') : setDialog('preview'))
  let body
  if (field.kind === 'group') {
    body = <GroupEditor field={field} value={value as Entry} path="" onChange={edit} />
  } else if (list && entry) {
    body = (
      <FieldEditor
        key={item}
        field={{ ...list.of, label: entryTitle(list, entry, item!) }}
        value={entry}
        path={`${item}`}
        onChange={(next) => edit(entries.with(item!, next as Entry))}
      />
    )
  } else if (list) {
    body = <EntryList id={id} field={list} value={entries} onChange={edit} />
  }

  return (
    <Problems value={problems}>
      <header className="bar">
        {entry && <a className="up" href={`#${id}`}>← {field.label}</a>}
        <h1>{entry ? '' : field.label}</h1>
        <span className="grow" role="status">{status || (dirty ? 'Unsaved changes' : '')}</span>
        <button type="button" onClick={() => setDialog('history')}>History</button>
        <button type="button" onClick={preview}>Preview</button>
        <button type="button" className="primary" disabled={!dirty || busy} onClick={() => void save()}>Save</button>
      </header>
      {problems.length > 0 && (
        <ul className="error" role="alert">
          {problems.map((p) => {
            const at = list ? Number(p.path.split('.')[0]) : undefined
            return (
              <li key={p.path + p.message}>
                {at === undefined ? p.message : <a href={`#${id}/${at}`}>{entryTitle(list!, entries[at], at)}: {p.message}</a>}
              </li>
            )
          })}
        </ul>
      )}
      <div className="body">{body}</div>
      {dialog === 'preview' && <Preview id={id} value={value} path={previewPath(id, entry)} onClose={() => setDialog(undefined)} />}
      {dialog === 'history' && (
        <History
          id={id}
          onClose={() => setDialog(undefined)}
          onPick={(old) => {
            setDialog(undefined)
            setValue(old)
            setStatus('Earlier version loaded. Save to put it on the site.')
          }}
        />
      )}
    </Problems>
  )
}
