import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import type * as Renderer from '../src/site/render.tsx'
import { check, text } from '../src/content/fields.ts'
import { moved, notFoundView, resolve } from '../src/site/view.ts'
import { createApp } from './app.ts'
import { compose, type Mail } from './mail.ts'

const EMAIL = 'editor@example.com'
const PASSWORD = 'correct horse battery'
let dir = ''
let base = ''
let cookie = ''
let server: Server
const sent: Mail[] = []
let mailWorks = true

// The page text does not matter here, only which page is chosen; the view is returned as JSON.
const renderer = {
  resolve,
  notFoundView,
  moved,
  renderPage: (_: string, view: unknown) => JSON.stringify(view),
} as unknown as typeof Renderer

before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'cms-'))
  cpSync('content', join(dir, 'content'), { recursive: true, filter: (f) => !f.includes('uploads/') })
  cpSync('content/uploads/brand', join(dir, 'content/uploads/brand'), { recursive: true })
  cpSync('server/paths.ts', join(dir, 'private/outside.txt'))
  const app = createApp({
    content: join(dir, 'content'),
    uploads: join(dir, 'content/uploads'),
    secret: join(dir, 'private'),
    load: async () => ({ template: '', renderer }),
    cache: true,
    mail: async (m) => {
      if (!mailWorks) throw new Error('Expected by the test: mail is down')
      sent.push(m)
    },
  })
  server = createServer((req, res) => void app(req, res))
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
after(() => {
  server.close()
  rmSync(dir, { recursive: true })
})

async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(base + path, {
    method,
    redirect: 'manual',
    headers: { origin: base, cookie, ...headers },
    body: body instanceof Uint8Array ? new Blob([new Uint8Array(body)]) : body === undefined ? undefined : JSON.stringify(body),
  })
  const raw = await res.text()
  return { status: res.status, headers: res.headers, raw, json: () => JSON.parse(raw) as any }
}
const takeCookie = (h: Headers) => h.get('set-cookie')!.split(';')[0]

test('the first editor needs the setup code, once', async () => {
  assert.deepEqual((await call('GET', '/api/session')).json(), { user: null, setup: true })
  assert.equal((await call('POST', '/api/setup', { code: 'guess', email: EMAIL, password: PASSWORD })).status, 403)
  const code = readFileSync(join(dir, 'private/setup-code.txt'), 'utf8')
  assert.equal((await call('POST', '/api/setup', { code, email: EMAIL, password: 'short' })).status, 422)
  const done = await call('POST', '/api/setup', { code, email: EMAIL, password: PASSWORD })
  assert.equal(done.status, 200)
  assert.match(done.headers.get('set-cookie')!, /HttpOnly; SameSite=Strict/)
  cookie = takeCookie(done.headers)
  assert.equal((await call('POST', '/api/setup', { code, email: 'x@example.com', password: PASSWORD })).status, 403)
})

test('nothing is reachable without a valid session', async () => {
  const requests: [string, string][] = [['GET', '/api/content/site'], ['PUT', '/api/content/site'], ['GET', '/api/media'], ['POST', '/api/media'], ['GET', '/api/users'], ['POST', '/api/preview'], ['GET', '/api/history/site']]
  for (const [method, path] of requests) {
    for (const bad of ['', cookie.slice(0, -3) + 'xxx']) {
      assert.equal((await call(method, path, method === 'GET' ? undefined : {}, { cookie: bad })).status, 401, `${method} ${path}`)
    }
  }
})

test('requests from another site are refused', async () => {
  assert.equal((await call('POST', '/api/logout', {}, { origin: 'https://evil.example' })).status, 403)
})

test('saving publishes the change, keeps the old version and refuses stale edits', async () => {
  const doc = (await call('GET', '/api/content/faqPage')).json()
  const oldTitle = doc.value.top.title
  const value = { ...doc.value, top: { ...doc.value.top, title: 'New title' } }
  assert.match((await call('GET', '/faqs/')).raw, new RegExp(oldTitle))
  assert.equal((await call('PUT', '/api/content/faqPage', { value, rev: doc.rev })).status, 200)
  assert.match((await call('GET', '/faqs/')).raw, /New title/)
  assert.equal((await call('PUT', '/api/content/faqPage', { value: doc.value, rev: doc.rev })).status, 409)
  const [version] = (await call('GET', '/api/history/faqPage')).json()
  assert.equal(version.by, EMAIL)
  assert.equal((await call('GET', `/api/history/faqPage/${version.at}`)).json().value.top.title, oldTitle)
})

test('content that would break or attack the site is refused with the field named', async () => {
  const { value, rev } = (await call('GET', '/api/content/site')).json()
  const bad = { ...value, name: ' ', cta: { label: 'x', href: 'javascript:alert(1)' }, logo: { src: '/uploads/../private/users.json', alt: '' } }
  const res = await call('PUT', '/api/content/site', { value: bad, rev })
  assert.equal(res.status, 422)
  assert.deepEqual(res.json().problems.map((p: any) => p.path), ['name', 'logo', 'cta.href'])

  const posts = (await call('GET', '/api/content/posts')).json()
  const twice = await call('PUT', '/api/content/posts', { value: [posts.value[0], ...posts.value], rev: posts.rev })
  assert.match(twice.json().problems[0].message, /used twice/)
})

test('drafts stay off the site but show in the preview', async () => {
  const { value, rev } = (await call('GET', '/api/content/posts')).json()
  const draft = { ...value[0], slug: 'secret-draft', title: 'Secret draft', published: false }
  assert.equal((await call('PUT', '/api/content/posts', { value: [draft, ...value], rev })).status, 200)
  assert.equal((await call('GET', '/blog/secret-draft/')).status, 404)
  assert.doesNotMatch((await call('GET', '/blog/')).raw, /Secret draft/)
  const preview = await call('POST', '/api/preview', { id: 'posts', value: [draft], path: '/blog/secret-draft/' })
  assert.match(preview.json().html, /Secret draft/)
})

test('uploads: real pictures only, never outside the folder, not deleted while in use', async () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0])
  const up = await call('POST', '/api/media?name=../../My%20Photo.html', png)
  const { src } = up.json()
  assert.match(src, /^\/uploads\/library\/my-photo-[0-9a-f]{8}\.png$/)
  assert.equal((await call('GET', src)).headers.get('content-type'), 'image/png')
  assert.equal((await call('POST', '/api/media?name=a.png', new TextEncoder().encode('<svg onload=alert(1)>'))).status, 422)
  assert.equal((await call('POST', '/api/media?name=a.png', new Uint8Array())).status, 422)
  assert.equal((await call('DELETE', `/api/media?src=${src}`)).status, 200)
  assert.equal((await call('GET', src)).status, 404)
  assert.equal((await call('DELETE', '/api/media?src=/uploads/brand/logo.webp')).status, 409)
  await call('DELETE', '/api/media?src=/uploads/../../private/outside.txt')
  assert.ok(readFileSync(join(dir, 'private/outside.txt')))
  assert.equal((await call('GET', '/uploads/%2e%2e/%2e%2e/private/outside.txt')).status, 404)
})

test('video ranges, as Safari asks for them', async () => {
  const part = await call('GET', '/uploads/brand/logo.webp', undefined, { range: 'bytes=0-1' })
  assert.equal(part.status, 206)
  assert.equal(part.headers.get('content-length'), '2')
  assert.equal((await call('GET', '/uploads/brand/logo.webp', undefined, { range: 'bytes=99999999-' })).status, 416)
})

test('addresses: missing slash redirects, unknown pages are 404', async () => {
  const res = await call('GET', '/about')
  assert.deepEqual([res.status, res.headers.get('location')], [301, '/about/'])
  const gone = await call('GET', '/clients/')
  assert.deepEqual([gone.status, gone.headers.get('location')], [301, '/about/'])
  for (const path of ['/nope/', '/work/constructor/', '/work/hartvan-clothing/extra/', '/%E0%A4%A']) {
    assert.ok([404, 400].includes((await call('GET', path)).status), path)
  }
})

test('a new password ends old sessions; five wrong passwords lock the account', async () => {
  const old = cookie
  const changed = await call('POST', '/api/password', { current: PASSWORD, password: `${PASSWORD}!` })
  cookie = takeCookie(changed.headers)
  assert.equal((await call('GET', '/api/users', undefined, { cookie: old })).status, 401)
  assert.equal((await call('GET', '/api/users')).status, 200)
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/api/login', { email: EMAIL, password: 'wrong' })).status, 401)
  assert.equal((await call('POST', '/api/login', { email: EMAIL, password: `${PASSWORD}!` })).status, 429)
})

test('contact form: delivers with the visitor as reply address, refuses bad input, reports failure, limits floods', async () => {
  const good = { name: 'Zoë', company: 'कल & Co', email: 'zoe@example.com', phone: '', msg: 'Hello\nthere', homepage: '' }
  const post = (body: unknown, headers = {}) => call('POST', '/api/contact', body, { cookie: '', ...headers })
  assert.equal((await post(good)).status, 200)
  assert.equal(sent[0].to, (await call('GET', '/api/content/site')).json().value.email)
  assert.equal(sent[0].replyTo, 'zoe@example.com')
  assert.match(sent[0].text, /Zoë[^]*Hello\nthere/)

  const injected = 'a@example.com\nBcc: victim@example.com'
  for (const bad of [{ name: ' ' }, { email: injected }, { email: 'a@b.co>,<c@d.co' }, { email: 'nope' }, { msg: 'x'.repeat(5001) }, { phone: 5 }]) {
    assert.ok([400, 422].includes((await post({ ...good, ...bad })).status), JSON.stringify(bad).slice(0, 60))
  }
  assert.equal((await post(good, { origin: 'https://evil.example' })).status, 403)
  assert.equal((await post({ ...good, homepage: 'http://spam.example' })).status, 200)
  assert.equal(sent.length, 1)

  mailWorks = false
  assert.equal((await post(good)).status, 500)
  mailWorks = true
  for (let i = 0; i < 28; i++) assert.equal((await post(good)).status, 200)
  assert.equal((await post(good)).status, 429)
})

test('a company name cannot add mail headers', () => {
  const subject = 'Project enquiry from X\nBcc: victim@example.com कल'
  const raw = compose({ to: 'us@example.com', replyTo: 'a@example.com', subject, text: 'Hi' })
  const head = raw.slice(0, raw.indexOf('\n\n'))
  assert.doesNotMatch(head, /Bcc/)
  const words = [.../^Subject: ([^]*?)\n(?! )/m.exec(head)![1].matchAll(/=\?UTF-8\?B\?(.*?)\?=/g)]
  assert.equal(words.map((w) => Buffer.from(w[1], 'base64').toString()).join(''), subject)
  assert.ok(words.every((w) => w[0].length <= 75))
})

test('a field added later starts with its text, but an emptied field stays empty', () => {
  const field = text('Line', { start: 'Hello' })
  assert.equal(check(field, undefined, []), 'Hello')
  assert.equal(check(field, '', []), '')
})
