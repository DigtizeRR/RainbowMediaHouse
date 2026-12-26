import { renderToString } from 'react-dom/server'
import App from '../App.tsx'
import type { Content } from '../content/schema.ts'
import { listPaths, moved, notFoundView, resolve, type View } from './view.ts'

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
/** JSON that is safe inside a <script>. */
const json = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

function structuredData({ path, site, page, image, seo }: View) {
  const org = {
    '@type': 'Organization',
    name: site.name,
    url: `${site.url}/`,
    logo: site.url + site.logo.src,
    email: site.email,
    sameAs: site.socials.map((s) => s.href),
  }
  if (page.kind === 'post') {
    return {
      '@type': 'BlogPosting',
      headline: page.post.title,
      description: seo.description,
      image: site.url + image,
      datePublished: page.post.date,
      mainEntityOfPage: site.url + path,
      author: org,
      publisher: org,
    }
  }
  if (page.kind === 'faqs') {
    return {
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }
  }
  if (page.kind === 'service') {
    return { '@type': 'Service', name: page.service.name, description: seo.description, provider: org }
  }
  return org
}

function head(view: View) {
  const { path, seo, image, site, page } = view
  const url = site.url + path
  const meta = (key: 'name' | 'property', name: string, content: string) => `<meta ${key}="${name}" content="${escape(content)}" />`
  return [
    `<title>${escape(seo.title)}</title>`,
    meta('name', 'description', seo.description),
    page.kind === 'notFound' ? meta('name', 'robots', 'noindex') : `<link rel="canonical" href="${escape(url)}" />`,
    meta('property', 'og:type', page.kind === 'post' ? 'article' : 'website'),
    meta('property', 'og:site_name', site.name),
    meta('property', 'og:title', seo.title),
    meta('property', 'og:description', seo.description),
    meta('property', 'og:url', url),
    image && meta('property', 'og:image', site.url + image),
    meta('name', 'twitter:card', 'summary_large_image'),
    `<script type="application/ld+json">${json({ '@context': 'https://schema.org', ...structuredData(view) })}</script>`,
  ].filter(Boolean).join('\n    ')
}

/** Fills the built `index.html` with one page. The page data travels along so the browser can take over. */
export function renderPage(template: string, view: View) {
  const parts: Record<string, string> = {
    head: head(view),
    app: renderToString(<App view={view} />),
    data: `<script type="application/json" id="view">${json(view)}</script>`,
  }
  return template.replace(/<!--(head|app|data)-->/g, (_, part: string) => parts[part])
}

export function sitemap(content: Content) {
  const urls = listPaths(content).map((p) => `  <url><loc>${escape(content.site.url + p)}</loc></url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

export const robots = (content: Content) => `User-agent: *\nDisallow: /admin/\nDisallow: /api/\nSitemap: ${content.site.url}/sitemap.xml\n`

export { listPaths, moved, notFoundView, resolve }
