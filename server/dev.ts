// `npm run dev`: the site and the CMS on one port, with hot reload.
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createServer as createVite } from 'vite'
import type * as Renderer from '../src/site/render.tsx'
import { createApp } from './app.ts'
import type { Mail } from './mail.ts'
import { openData } from './paths.ts'

const root = process.cwd()
const port = Number(process.env.PORT ?? 5173)
const server = createServer()
// Vite would otherwise hand out any file in the repo, the CMS secrets included.
const fs = { deny: ['**/data/**', '.env', '.env.*', '*.{crt,pem}', '**/.git/**'] }
const vite = await createVite({ root, appType: 'custom', server: { middlewareMode: true, ws: { server }, fs, watch: { ignored: ['**/dist/**', '**/build/**'] } } })

const load = async (url: string) => ({
  template: await vite.transformIndexHtml(url, readFileSync('index.html', 'utf8')),
  renderer: (await vite.ssrLoadModule('/src/site/render.tsx')) as typeof Renderer,
})
// Nothing is sent from a developer's computer.
const mail = async (m: Mail) => console.log('Contact form:', m)
const app = createApp({ ...openData(root), load, cache: false, mail })

server.on('request', (req, res) => {
  const fail = (e: unknown) => {
    if (e instanceof Error) vite.ssrFixStacktrace(e)
    console.error(e)
    res.statusCode = 500
    res.end(String(e))
  }
  const path = (req.url ?? '/').split('?')[0]
  if (path === '/admin') return void res.writeHead(301, { Location: '/admin/' }).end()
  if (path === '/admin/') {
    vite.transformIndexHtml('/admin/', readFileSync('admin/index.html', 'utf8')).then((html) => res.setHeader('Content-Type', 'text/html').end(html), fail)
    return
  }
  // API and uploads never belong to Vite; it would serve files from the repo.
  if (path.startsWith('/api/') || path.startsWith('/uploads/')) return void app(req, res).catch(fail)
  vite.middlewares(req, res, () => void app(req, res).catch(fail))
})
// This computer only: the development server is not hardened for a network.
server.listen(port, 'localhost', () => console.log(`Site  http://localhost:${port}\nCMS   http://localhost:${port}/admin/`))
