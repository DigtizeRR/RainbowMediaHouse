import { useEffect, useRef, useState, type DragEvent } from 'react'
import { api, messageOf, type MediaFile } from './api'

const MAX_SIDE = 2000
const isVideo = (src: string) => src.endsWith('.mp4')

/** Large camera pictures become WebP of a sensible size before they are sent. GIFs keep their animation. */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    return file // Not a picture the browser can read; the server answers with the reason.
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.84))
  return small && small.size < file.size ? small : file
}

const size = (bytes: number) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.ceil(bytes / 1e3)} KB`)

type Props = { kind?: 'picture' | 'video'; onPick?: (src: string) => void }

export function MediaLibrary({ kind, onPick }: Props) {
  const [files, setFiles] = useState<MediaFile[]>([])
  const [search, setSearch] = useState('')
  const [note, setNote] = useState('')
  const [over, setOver] = useState(false)

  useEffect(() => {
    api.media().then(setFiles, (e: unknown) => setNote(messageOf(e)))
  }, [])

  const upload = async (list: FileList | null) => {
    if (!list?.length) return
    const picked = [...list]
    try {
      let src = ''
      for (const [i, file] of picked.entries()) {
        setNote(`Uploading ${i + 1} of ${picked.length}…`)
        src = (await api.upload(await shrink(file), file.name)).src
      }
      setNote('')
      if (onPick && picked.length === 1 && isVideo(src) === (kind === 'video')) return onPick(src)
      setFiles(await api.media())
    } catch (e) {
      setNote(messageOf(e))
    }
  }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    void upload(e.dataTransfer.files)
  }
  const remove = async (src: string) => {
    if (!confirm('Delete this file for good?')) return
    try {
      await api.removeMedia(src)
      setFiles(files.filter((f) => f.src !== src))
    } catch (e) {
      setNote(messageOf(e))
    }
  }

  const shown = files.filter((f) => (!kind || isVideo(f.src) === (kind === 'video')) && f.src.includes(search.toLowerCase()))
  return (
    <div className={over ? 'media over' : 'media'} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <div className="tools">
        <label className="upload">
          Upload files
          <input type="file" multiple accept={kind === 'video' ? 'video/mp4' : kind === 'picture' ? 'image/*' : 'image/*,video/mp4'} onChange={(e) => { void upload(e.target.files); e.target.value = '' }} />
        </label>
        <input type="search" placeholder="Search by name" aria-label="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <span role="status">{note || 'You can also drop files here.'}</span>
      </div>
      <ul>
        {shown.map((f) => {
          const name = f.src.split('/').at(-1)!
          const picture = isVideo(f.src) ? <video src={f.src} preload="metadata" muted /> : <img src={f.src} alt="" loading="lazy" />
          return (
            <li key={f.src}>
              {onPick ? <button type="button" aria-label={`Use ${name}`} onClick={() => onPick(f.src)}>{picture}</button> : <a href={f.src} target="_blank" rel="noopener" aria-label={`Open ${name}`}>{picture}</a>}
              <span title={name}>{name}</span>
              <small>
                {size(f.size)}
                {!onPick && (f.used ? ' · in use' : <button type="button" onClick={() => void remove(f.src)}>Delete</button>)}
              </small>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** The library in a dialog, to choose one file. */
export function MediaDialog({ kind, onPick, onClose }: { kind: 'picture' | 'video'; onPick: (src: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => ref.current!.showModal(), [])
  return (
    <dialog ref={ref} className="picker" onClose={onClose}>
      <header className="bar">
        <h1>Choose a {kind}</h1>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      <MediaLibrary kind={kind} onPick={onPick} />
    </dialog>
  )
}
