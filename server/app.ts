import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { check, isRecord } from '../src/content/fields.ts'
import { isDocId, schema, type Content } from '../src/content/schema.ts'
import type * as Renderer from '../src/site/render.tsx'
import { Auth, MIN_PASSWORD } from './auth.ts'
import { listUploads, receiveUpload, removeUpload, sendFile, UploadError } from './files.ts'
import type { Mail } from './mail.ts'
import { Store } from './store.ts'

type Options = {
  content: string
  uploads: string
  secret: string
  /** The built `index.html` and the page renderer. In development both come from Vite. */
  load: (path: string) => Promise<{ template: string; renderer: typeof Renderer }>
  /** Keep rendered pages until the content changes. */
  cache: boolean
  /** Delivers a message from the contact form. */
  mail: (mail: Mail) => Promise<void>
}

class Reply extends Error {
  status: number
  body: unknown
  constructor(status: number, body: unknown) {
    super()
    this.status = status
    this.body = body
  }
}
const refuse = (status: number, message: string) => new Reply(status, { message })

const COOKIE = 'rmh_session'
const MAX_JSON = 4 * 1024 * 1024
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Stricter, because it goes into a mail header. */
const REPLY_TO = /^[\w.!#$%&'*+/=?^`{|}~-]+@[\w-]+(\.[\w-]+)+$/
const MESSAGES_PER_HOUR = 30

async function readJson(req: IncomingMessage) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length
    if (size > MAX_JSON) throw refuse(413, 'Too much text')
    chunks.push(chunk)
  }
  let body: unknown
  try {
    body = JSON.parse(Buffer.concat(chunks).toString())
  } catch {
    throw refuse(400, 'Not valid JSON')
  }
  if (!isRecord(body)) throw refuse(400, 'Not valid JSON')
  return body
}

function textOf(body: Record<string, unknown>, key: string) {
  const value = body[key]
  if (typeof value !== 'string') throw refuse(400, `Missing ${key}`)
  return value
}

function emailOf(body: Record<string, unknown>) {
  const email = textOf(body, 'email').trim().toLowerCase()
  if (!EMAIL.test(email)) throw refuse(422, 'Enter a valid email address')
  return email
}

/** A field of the contact form. */
function answerOf(body: Record<string, unknown>, key: string, max: number, required = true) {
  const value = textOf(body, key).trim()
  if (required && !value) throw refuse(422, `Missing ${key}`)
  if (value.length > max) throw refuse(422, `The ${key} is too long`)
  return value
}

function newPasswordOf(body: Record<string, unknown>) {
  const password = textOf(body, 'password')
  if (password.length < MIN_PASSWORD) throw refuse(422, `Use at least ${MIN_PASSWORD} characters for the password`)
  return password
}

/** Answers the CMS API (`/api/`), uploads and pages. Built assets are served by the caller. */
export function createApp({ content: contentDir, uploads, secret, load, cache, mail }: Options) {
  const store = new Store(contentDir, join(secret, 'history'))
  const auth = new Auth(secret)
  auth.setupCode()
  const pages = new Map<string, string>()
  let pagesRev = ''
  let messages: number[] = []

  function setSession(req: IncomingMessage, res: ServerResponse, token: string) {
    const secure = req.headers['x-forwarded-proto'] === 'https' || 'encrypted' in req.socket
    const age = token ? 7 * 24 * 3600 : 0
    res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? '; Secure' : ''}`)
  }

  async function api(req: IncomingMessage, res: ServerResponse, url: URL): Promise<unknown> {
    const route = `${req.method} ${url.pathname.slice('/api'.length)}`
    if (req.method !== 'GET') {
      // Another site must not be able to act with an editor's session.
      const origin = req.headers.origin
      if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.host) throw refuse(403, 'Wrong origin')
    }
    const token = new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(req.headers.cookie ?? '')?.[1]
    const user = auth.who(token)

    switch (route) {
      case 'GET /session':
        return { user: user ?? null, setup: !!auth.setupCode() }
      case 'POST /setup': {
        const body = await readJson(req)
        const email = emailOf(body)
        if (!(await auth.setUp(textOf(body, 'code').trim(), email, newPasswordOf(body)))) throw refuse(403, 'Wrong setup code')
        setSession(req, res, auth.issue(email))
        return { user: email }
      }
      case 'POST /login': {
        const body = await readJson(req)
        const email = emailOf(body)
        const verdict = await auth.verify(email, textOf(body, 'password'))
        if (verdict === 'locked') throw refuse(429, 'Too many attempts. Try again in 15 minutes.')
        if (!verdict) throw refuse(401, 'Wrong email or password')
        setSession(req, res, auth.issue(email))
        return { user: email }
      }
      case 'POST /contact': {
        const body = await readJson(req)
        const name = answerOf(body, 'name', 100)
        const company = answerOf(body, 'company', 100)
        const email = answerOf(body, 'email', 200)
        const phone = answerOf(body, 'phone', 50, false)
        const msg = answerOf(body, 'msg', 5000, false)
        if (!REPLY_TO.test(email)) throw refuse(422, 'Enter a valid email address')
        // Visitors never see this field, so only a robot fills it in. It is told that all went well.
        if (body.homepage) return {}
        messages = messages.filter((at) => at > Date.now() - 3600_000)
        if (messages.length >= MESSAGES_PER_HOUR) throw refuse(429, 'Too many messages')
        messages.push(Date.now())
        await mail({
          to: store.all().content.site.email,
          replyTo: email,
          subject: `Project enquiry from ${company}`,
          text: `Name: ${name}\nCompany: ${company}\nEmail: ${email}\nPhone: ${phone || '-'}\n\n${msg}\n`,
        })
        return {}
      }
    }

    if (!user) throw refuse(401, 'Sign in first')

    switch (route) {
      case 'POST /logout':
        setSession(req, res, '')
        return {}
      case 'GET /media': {
        const used = JSON.stringify(store.all().content)
        return listUploads(uploads).map((f) => ({ ...f, used: used.includes(f.src) }))
      }
      case 'POST /media':
        try {
          return { src: await receiveUpload(req, uploads, url.searchParams.get('name') ?? '') }
        } catch (e) {
          throw e instanceof UploadError ? refuse(422, e.message) : e
        }
      case 'DELETE /media': {
        const src = url.searchParams.get('src') ?? ''
        if (JSON.stringify(store.all().content).includes(src)) throw refuse(409, 'This file is used on the site')
        removeUpload(uploads, src)
        return {}
      }
      case 'GET /users':
        return auth.emails()
      case 'POST /users': {
        const body = await readJson(req)
        const email = emailOf(body)
        if (auth.emails().includes(email)) throw refuse(409, 'This editor already exists')
        await auth.setPassword(email, newPasswordOf(body))
        return auth.emails()
      }
      case 'DELETE /users': {
        const email = url.searchParams.get('email') ?? ''
        if (email === user) throw refuse(409, 'You cannot remove yourself')
        auth.remove(email)
        return auth.emails()
      }
      case 'POST /password': {
        const body = await readJson(req)
        const verdict = await auth.verify(user, textOf(body, 'current'))
        if (verdict !== true) throw refuse(verdict === 'locked' ? 429 : 403, 'The current password is wrong')
        await auth.setPassword(user, newPasswordOf(body))
        setSession(req, res, auth.issue(user))
        return {}
      }
      case 'POST /preview': {
        const body = await readJson(req)
        const id = textOf(body, 'id')
        if (!isDocId(id)) throw refuse(404, 'Unknown document')
        const { content } = store.all()
        // `check` returns the shape `Content` is derived from, whatever is still wrong with the draft.
        const draft = { ...content, [id]: check(schema[id], body.value, []) } as Content
        const path = textOf(body, 'path')
        const { template, renderer } = await load(path)
        const view = renderer.resolve(draft, path, true) ?? renderer.notFoundView(draft)
        return { html: renderer.renderPage(template, view) }
      }
    }

    const doc = /^(GET|PUT) \/(content|history)\/(\w+)(?:\/(\d+))?$/.exec(route)
    if (doc && isDocId(doc[3])) {
      const [, method, kind, id, at] = doc
      if (kind === 'content' && method === 'GET') {
        const { value, rev } = store.get(id)
        return { value, rev }
      }
      if (kind === 'content') {
        const body = await readJson(req)
        const result = store.save(id, body.value, textOf(body, 'rev'), user)
        if (result.ok) return { value: result.value, rev: result.rev }
        if (result.reason === 'conflict') throw refuse(409, 'Somebody else saved this in the meantime. Reload to get their version.')
        throw new Reply(422, { message: 'Some fields need attention', problems: result.problems })
      }
      if (method === 'GET') {
        if (!at) return store.history(id)
        const value = store.version(id, Number(at))
        if (value) return { value }
      }
    }
    throw refuse(404, 'Not found')
  }

  async function page(path: string) {
    const { content, rev } = store.all()
    if (rev !== pagesRev) {
      pages.clear()
      pagesRev = rev
    }
    const kept = pages.get(path)
    if (kept) return { status: 200, html: kept }
    const { template, renderer } = await load(path)
    const view = renderer.resolve(content, path)
    if (!view) {
      const target = renderer.moved[path.endsWith('/') ? path : `${path}/`]
      if (target) return { status: 301, location: target }
      if (!path.endsWith('/') && renderer.resolve(content, `${path}/`)) return { status: 301, location: `${path}/` }
      return { status: 404, html: renderer.renderPage(template, renderer.notFoundView(content)) }
    }
    const html = renderer.renderPage(template, view)
    if (cache) pages.set(path, html)
    return { status: 200, html }
  }

  return async function handle(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(req.url ?? '/', 'http://host')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('X-Frame-Options', 'SAMEORIGIN')

    if (url.pathname.startsWith('/api/')) {
      let status = 200
      let body: unknown
      try {
        body = await api(req, res, url)
      } catch (e) {
        if (!(e instanceof Reply)) console.error(e)
        status = e instanceof Reply ? e.status : 500
        body = e instanceof Reply ? e.body : { message: 'Something went wrong on the server' }
      }
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body))
      return
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') return void res.writeHead(405).end()
    let path: string
    try {
      path = decodeURIComponent(url.pathname)
    } catch {
      return void res.writeHead(400).end()
    }
    if (path.startsWith('/uploads/') && sendFile(req, res, uploads, path.slice('/uploads'.length), 'public, max-age=86400')) return

    if (path === '/sitemap.xml' || path === '/robots.txt') {
      const { renderer } = await load(path)
      const { content } = store.all()
      const xml = path === '/sitemap.xml'
      res.writeHead(200, { 'Content-Type': xml ? 'application/xml' : 'text/plain' }).end(xml ? renderer.sitemap(content) : renderer.robots(content))
      return
    }
    const { status, html, location } = await page(path)
    if (location) return void res.writeHead(status, { Location: location }).end()
    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }).end(html)
  }
}
