import { use, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { COLORS, type Field, type GroupField, type ListField, type Picture } from '../src/content/fields'
import { api } from './api'
import { entryTitle, move, newEntry, Problems, slugify } from './entries'
import { MediaDialog } from './Media'

type Rec = Record<string, unknown>
type Props<F, V> = { field: F; value: V; path: string; onChange: (value: V) => void }

function Labelled({ field, path, children }: { field: Field; path: string; children: (id: string) => ReactNode }) {
  const id = useId()
  const problem = use(Problems).find((p) => p.path === path)
  return (
    <div className={problem ? 'field bad' : 'field'}>
      <label htmlFor={id}>{field.label}</label>
      {children(id)}
      {field.hint && <small>{field.hint}</small>}
      {problem && <small className="error">{problem.message}</small>}
    </div>
  )
}

function PictureInput({ id, value, onChange }: { id: string; value: Picture; onChange: (v: Picture) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="picture">
      <button id={id} type="button" className="thumb" onClick={() => setOpen(true)}>
        {value.src ? <img src={value.src} alt="" /> : 'Choose'}
      </button>
      <div>
        <input aria-label="Description for people who cannot see the picture" placeholder="Describe the picture" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
        <div className="inline">
          <button type="button" onClick={() => setOpen(true)}>{value.src ? 'Replace' : 'Choose'}</button>
          {value.src && <button type="button" onClick={() => onChange({ src: '', alt: '' })}>Remove</button>}
        </div>
      </div>
      {open && <MediaDialog kind="picture" onClose={() => setOpen(false)} onPick={(src) => { setOpen(false); onChange({ ...value, src }) }} />}
    </div>
  )
}

function VideoInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="picture">
      {value && <video className="thumb" src={value} muted preload="metadata" />}
      <button id={id} type="button" onClick={() => setOpen(true)}>{value ? 'Replace' : 'Choose'}</button>
      {open && <MediaDialog kind="video" onClose={() => setOpen(false)} onPick={(src) => { setOpen(false); onChange(src) }} />}
    </div>
  )
}

function ColorInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const own = value.startsWith('#')
  return (
    <div className="colors">
      {COLORS.map((c) => (
        <button key={c} type="button" title={c} aria-label={c} aria-pressed={value === `var(--${c})`} style={{ background: `var(--${c})` }} onClick={() => onChange(`var(--${c})`)} />
      ))}
      <label>
        Own colour
        <input id={id} type="color" className={own ? 'on' : undefined} value={own ? value : '#888888'} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  )
}

function RefsInput({ to, value, onChange }: { to: 'services' | 'projects'; value: string[]; onChange: (v: string[]) => void }) {
  const [all, setAll] = useState<{ slug: string; name: string }[]>([])
  useEffect(() => {
    // The server checks every document against the schema, where both lists have a slug and a name.
    api.doc(to).then((d) => setAll(d.value as { slug: string; name: string }[]), () => setAll([]))
  }, [to])
  const rest = all.filter((x) => !value.includes(x.slug))
  return (
    <div className="refs">
      {value.map((slug, i) => (
        <span key={slug}>
          {i > 0 && <button type="button" aria-label={`Move ${slug} earlier`} onClick={() => onChange(move(value, i, i - 1))}>←</button>}
          {all.find((x) => x.slug === slug)?.name ?? slug}
          <button type="button" aria-label={`Remove ${slug}`} onClick={() => onChange(value.toSpliced(i, 1))}>×</button>
        </span>
      ))}
      {rest.length > 0 && (
        <select aria-label="Add" value="" onChange={(e) => onChange([...value, e.target.value])}>
          <option value="">Add…</option>
          {rest.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
        </select>
      )}
    </div>
  )
}

const MARKS: { label: string; title: string; before: string; after?: string; line?: boolean }[] = [
  { label: 'H2', title: 'Heading', before: '## ', line: true },
  { label: 'H3', title: 'Small heading', before: '### ', line: true },
  { label: 'B', title: 'Bold', before: '**', after: '**' },
  { label: 'I', title: 'Italic', before: '*', after: '*' },
  { label: 'Link', title: 'Link', before: '[', after: '](https://)' },
  { label: 'List', title: 'List', before: '- ', line: true },
  { label: 'Quote', title: 'Quote', before: '> ', line: true },
]

function MarkdownInput({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [picking, setPicking] = useState(false)
  const put = (from: number, to: number, text: string, caret: number) => {
    onChange(value.slice(0, from) + text + value.slice(to))
    requestAnimationFrame(() => {
      ref.current!.focus()
      ref.current!.setSelectionRange(caret, caret)
    })
  }
  const mark = ({ before, after = '', line }: (typeof MARKS)[number]) => {
    const { selectionStart, selectionEnd } = ref.current!
    if (line) {
      const from = value.lastIndexOf('\n', selectionStart - 1) + 1
      const text = value.slice(from, selectionEnd).split('\n').map((l) => before + l).join('\n')
      put(from, selectionEnd, text, from + text.length)
    } else {
      const text = before + value.slice(selectionStart, selectionEnd) + after
      put(selectionStart, selectionEnd, text, selectionStart + text.length - after.length)
    }
  }
  return (
    <div className="markdown">
      <div className="inline" role="group" aria-label="Formatting">
        {MARKS.map((m) => <button key={m.label} type="button" title={m.title} onClick={() => mark(m)}>{m.label}</button>)}
        <button type="button" onClick={() => setPicking(true)}>Picture</button>
      </div>
      <textarea id={id} ref={ref} rows={24} value={value} onChange={(e) => onChange(e.target.value)} />
      <small>Leave an empty line between paragraphs. Use Preview to see the result.</small>
      {picking && (
        <MediaDialog
          kind="picture"
          onClose={() => setPicking(false)}
          onPick={(src) => {
            setPicking(false)
            const at = ref.current!.selectionStart
            const text = `\n\n![Describe the picture](${src})\n\n`
            put(at, at, text, at + text.length)
          }}
        />
      )}
    </div>
  )
}

function ListEditor({ field, value, path, onChange }: Props<ListField, unknown[]>) {
  const simple = field.of.kind !== 'group'
  return (
    <fieldset className="list">
      <legend>{field.label}</legend>
      {value.map((v, i) => {
        const at = `${path}.${i}`
        const tools = (
          <span className="inline">
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>↑</button>
            <button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))}>↓</button>
            <button type="button" aria-label="Remove" onClick={() => onChange(value.toSpliced(i, 1))}>×</button>
          </span>
        )
        const body = <FieldEditor field={field.of} value={v} path={at} onChange={(next) => onChange(value.with(i, next))} />
        return simple ? (
          <div className="entry" key={i}>{body}{tools}</div>
        ) : (
          <details key={i} open={value.length < 4}>
            <summary>{entryTitle(field, v, i)}</summary>
            {body}
            {tools}
          </details>
        )
      })}
      <button type="button" onClick={() => onChange([...value, newEntry(field)])}>Add {field.item}</button>
    </fieldset>
  )
}

export function GroupEditor({ field, value, path, onChange }: Props<GroupField, Rec>) {
  const change = (key: string, next: unknown) => {
    const out = { ...value, [key]: next }
    // Until it is published, a page address follows the name.
    if ((key === 'name' || key === 'title') && 'slug' in field.fields && value.published === false) out.slug = slugify(String(next))
    onChange(out)
  }
  return Object.entries(field.fields).map(([key, f]) => (
    <FieldEditor key={key} field={f} value={value[key]} path={path ? `${path}.${key}` : key} onChange={(v) => change(key, v)} />
  ))
}

/** The form control for any field. The casts hold because the server returns every document in the shape of its schema. */
export function FieldEditor({ field, value, path, onChange }: Props<Field, unknown>) {
  if (field.kind === 'group') {
    return (
      <fieldset>
        <legend>{field.label}</legend>
        <GroupEditor field={field} value={value as Rec} path={path} onChange={onChange} />
      </fieldset>
    )
  }
  if (field.kind === 'list') return <ListEditor field={field} value={value as unknown[]} path={path} onChange={onChange} />
  if (field.kind === 'toggle') {
    return (
      <label className="toggle">
        <input type="checkbox" checked={value as boolean} onChange={(e) => onChange(e.target.checked)} />
        {field.label}
        {field.hint && <small>{field.hint}</small>}
      </label>
    )
  }
  const text = value as string
  return (
    <Labelled field={field} path={path}>
      {(id) => {
        switch (field.kind) {
          case 'text':
            return field.long
              ? <textarea id={id} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />
              : <input id={id} value={text} onChange={(e) => onChange(e.target.value)} />
          case 'markdown':
            return <MarkdownInput id={id} value={text} onChange={onChange} />
          case 'number':
            return <input id={id} type="number" value={value as number} onChange={(e) => onChange(e.target.valueAsNumber || 0)} />
          case 'slug':
            return <input id={id} value={text} spellCheck={false} onChange={(e) => onChange(e.target.value)} />
          case 'link':
            return <input id={id} value={text} spellCheck={false} placeholder="/contact/ or https://…" onChange={(e) => onChange(e.target.value)} />
          case 'date':
            return <input id={id} type="date" value={text} onChange={(e) => onChange(e.target.value)} />
          case 'color':
            return <ColorInput id={id} value={text} onChange={onChange} />
          case 'picture':
            return <PictureInput id={id} value={value as Picture} onChange={onChange} />
          case 'video':
            return <VideoInput id={id} value={text} onChange={onChange} />
          case 'choice':
            return (
              <select id={id} value={text} onChange={(e) => onChange(e.target.value)}>
                {field.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            )
          case 'choices': {
            const picked = value as string[]
            return (
              <div className="inline" id={id}>
                {field.options.map((o) => (
                  <label key={o} className="toggle">
                    <input type="checkbox" checked={picked.includes(o)} onChange={(e) => onChange(field.options.filter((x) => (x === o ? e.target.checked : picked.includes(x))))} />
                    {o}
                  </label>
                ))}
              </div>
            )
          }
          case 'refs':
            return <RefsInput to={field.to} value={value as string[]} onChange={onChange} />
        }
      }}
    </Labelled>
  )
}

