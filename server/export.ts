// Last step of `npm run build`: writes the whole site as plain files to `dist/`, for hosting without Node.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { listPaths, notFoundView, renderPage, resolve as resolveView, robots, sitemap } from '../src/site/render.tsx'
import { openData } from './paths.ts'
import { Store } from './store.ts'

const root = resolve(import.meta.dirname, '../..')
const client = resolve(root, 'build/client')
const out = resolve(root, 'dist')
const { content: contentDir, uploads, secret } = openData(root)
const { content } = new Store(contentDir, secret).all()
const template = readFileSync(resolve(client, 'index.html'), 'utf8')

rmSync(out, { recursive: true, force: true })
// The CMS needs its server, so it stays out of the static site.
cpSync(client, out, { recursive: true, filter: (from) => !basename(from).startsWith('admin') })
cpSync(uploads, resolve(out, 'uploads'), { recursive: true, filter: (from) => !basename(from).startsWith('.') })

const write = (path: string, text: string) => {
  const file = resolve(out, `.${path}`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}
const paths = listPaths(content)
for (const path of paths) write(`${path}index.html`, renderPage(template, resolveView(content, path)!))
write('/404.html', renderPage(template, notFoundView(content)))
write('/sitemap.xml', sitemap(content))
write('/robots.txt', robots(content))
console.log(`dist/: ${paths.length} pages`)
