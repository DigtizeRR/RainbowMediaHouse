// `npm start`: the built site and the CMS. Settings: PORT, DATA_DIR (see paths.ts), NOINDEX=1 on staging.
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import * as renderer from '../src/site/render.tsx'
import { createApp } from './app.ts'
import { sendFile } from './files.ts'
import { sendmail } from './mail.ts'
import { openData } from './paths.ts'

const root = resolve(import.meta.dirname, '../..')
const client = resolve(root, 'build/client')
const template = readFileSync(resolve(client, 'index.html'), 'utf8')
const app = createApp({ ...openData(root), load: async () => ({ template, renderer }), cache: true, mail: sendmail })
const ADMIN_POLICY =
  "default-src 'self'; script-src 'self' 'inline-speculation-rules'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'"

createServer((req, res) => {
  if (process.env.NOINDEX) res.setHeader('X-Robots-Tag', 'noindex, nofollow')
  const path = (req.url ?? '/').split('?')[0]
  if (path === '/admin') return void res.writeHead(301, { Location: '/admin/' }).end()
  if (path === '/admin/') {
    res.setHeader('Content-Security-Policy', ADMIN_POLICY)
    sendFile(req, res, client, '/admin/index.html', 'no-cache')
    return
  }
  // Built files carry a hash in their name, so they never change in place.
  if (path.startsWith('/assets/') && sendFile(req, res, client, path, 'public, max-age=31536000, immutable')) return
  if (/^\/[\w-]+\.png$/.test(path) && sendFile(req, res, client, path, 'public, max-age=86400')) return
  app(req, res).catch((e: unknown) => {
    console.error(e)
    if (!res.headersSent) res.writeHead(500)
    res.end()
  })
}).listen(Number(process.env.PORT ?? 3000), () => console.log(`Listening on ${process.env.PORT ?? 3000}`))
