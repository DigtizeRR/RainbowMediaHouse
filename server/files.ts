import { randomBytes } from 'node:crypto'
import { createReadStream, createWriteStream, mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, relative, resolve, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
}
const MAX_UPLOAD = 100 * 1024 * 1024

function inside(root: string, path: string) {
  const file = resolve(root, `.${path}`)
  if (file.startsWith(root + sep)) return file
}

/** Sends a file below `root`. Answers `false`, sending nothing, if there is none. Supports ranges, which Safari needs for video. */
export function sendFile(req: IncomingMessage, res: ServerResponse, root: string, path: string, cache: string) {
  const file = inside(root, path)
  if (!file) return false
  const stat = statSync(file, { throwIfNoEntry: false })
  if (!stat?.isFile()) return false

  const etag = `"${stat.size.toString(36)}-${Math.trunc(stat.mtimeMs).toString(36)}"`
  res.setHeader('ETag', etag)
  res.setHeader('Cache-Control', cache)
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304).end()
    return true
  }

  let start = 0
  let end = stat.size - 1
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1])
      if (range[2]) end = Math.min(end, Number(range[2]))
    } else start = Math.max(0, stat.size - Number(range[2]))
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end()
      return true
    }
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`)
  }
  res.setHeader('Content-Length', stat.size ? end - start + 1 : 0)
  if (req.method === 'HEAD' || !stat.size) res.end()
  // A visitor who leaves mid-download is not an error.
  else pipeline(createReadStream(file, { start, end }), res).catch(() => res.destroy())
  return true
}

/** File type from its first bytes. The name and the browser's claim are not trusted. SVG is left out: it can carry scripts. */
function sniff(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg'
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return '.png'
  if (b.toString('latin1', 0, 4) === 'GIF8') return '.gif'
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return '.webp'
  if (b.toString('latin1', 4, 8) === 'ftyp') return '.mp4'
}

export class UploadError extends Error {}

/** Stores the request body as a new file and returns its address. */
export async function receiveUpload(req: IncomingMessage, uploads: string, name: string) {
  const dir = join(uploads, 'library')
  mkdirSync(dir, { recursive: true })
  const id = randomBytes(4).toString('hex')
  const temp = join(dir, `.${id}.part`)
  let first: Buffer | undefined
  let size = 0
  try {
    await pipeline(
      req,
      async function* (chunks: AsyncIterable<Buffer>) {
        for await (const chunk of chunks) {
          size += chunk.length
          if (size > MAX_UPLOAD) throw new UploadError('The file is larger than 100 MB')
          first ??= chunk
          yield chunk
        }
      },
      createWriteStream(temp),
    )
    const type = first && sniff(first)
    if (!type) throw new UploadError('Use a JPG, PNG, WebP or GIF picture, or an MP4 video')
    const base = name.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
    const file = `${base || 'file'}-${id}${type}`
    renameSync(temp, join(dir, file))
    return `/uploads/library/${file}`
  } catch (e) {
    rmSync(temp, { force: true })
    throw e
  }
}

export function listUploads(uploads: string) {
  return readdirSync(uploads, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && !f.name.startsWith('.'))
    .map((f) => {
      const file = join(f.parentPath, f.name)
      const { size, mtimeMs } = statSync(file)
      return { src: `/uploads/${relative(uploads, file).replaceAll(sep, '/')}`, size, at: mtimeMs }
    })
    .sort((a, b) => b.at - a.at || a.src.localeCompare(b.src))
}

export function removeUpload(uploads: string, src: string) {
  const file = src.startsWith('/uploads/') && inside(uploads, src.slice('/uploads'.length))
  if (file) rmSync(file, { force: true })
}
