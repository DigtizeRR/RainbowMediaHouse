import type { Content, Post, Project, Service } from '../content/schema.ts'

/** Ground and text colour at the top of a page. The nav sits on it until the page scrolls. */
export type Ground = { bg: string; fg: string }
export type Seo = { title: string; description: string }

const DARK_TOKENS = ['ink', 'red', 'blue', 'green', 'sky'].map((t) => `var(--${t})`)
/** Whether a colour from the content is dark. */
export function isDark(color: string) {
  if (!color.startsWith('#')) return DARK_TOKENS.includes(color)
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 < 140
}

export type ServiceCard = Pick<Service, 'name' | 'slug' | 'discipline' | 'includes' | 'picture' | 'tall' | 'bg'>
export type WorkCard = Pick<Project, 'name' | 'slug' | 'categories' | 'year' | 'cover' | 'bg' | 'fg'> & { shots: string[] }
export type PostCard = Pick<Post, 'title' | 'short' | 'tag' | 'slug' | 'date' | 'cover'>

const serviceCard = ({ name, slug, discipline, includes, picture, tall, bg }: Service): ServiceCard => ({ name, slug, discipline, includes, picture, tall, bg })
const workCard = ({ name, slug, categories, year, cover, bg, fg, gallery }: Project): WorkCard => ({
  name, slug, categories, year, cover, bg, fg, shots: gallery.slice(0, 3).map((g) => g.src),
})
const postCard = ({ title, short, tag, slug, date, cover }: Post): PostCard => ({ title, short, tag, slug, date, cover })

function pick<T extends { slug: string }>(from: T[], slugs: string[]) {
  return slugs.flatMap((s) => from.find((x) => x.slug === s) ?? [])
}

type PageOf = {
  home: Pick<Content, 'home' | 'testimonials'> & { services: ServiceCard[]; work: WorkCard[]; posts: PostCard[]; read: string; clients: Content['clients'] }
  about: Pick<Content, 'about' | 'process' | 'testimonials'>
  services: Pick<Content, 'servicesPage' | 'process'> & { services: ServiceCard[] }
  service: { service: Service; detail: Content['servicesPage']['detail']; work: WorkCard[]; more: ServiceCard[]; process: Content['process'] }
  work: Pick<Content, 'workPage'> & { work: WorkCard[] }
  project: { project: Project; detail: Content['workPage']['detail']; next: WorkCard }
  clients: Pick<Content, 'clientsPage' | 'clients' | 'testimonials'>
  blog: Pick<Content, 'blogPage'> & { posts: PostCard[] }
  post: Pick<Content, 'blogPage'> & { post: Post; more: PostCard[] }
  faqs: Pick<Content, 'faqPage' | 'faqs'>
  contact: Pick<Content, 'contactPage'>
  notFound: Pick<Content, 'notFound'>
}
export type PageData = { [K in keyof PageOf]: { kind: K } & PageOf[K] }[keyof PageOf]
export type PropsOf<K extends keyof PageOf> = PageOf[K]

export type View = {
  path: string
  seo: Seo
  /** Picture for link previews. */
  image: string
  site: Content['site']
  year: number
  ground: Ground
  page: PageData
}

const on = (bg: string, fg = 'var(--paper)'): Ground => ({ bg, fg })
/** Inner pages open on the pale cloud picture (`.mast`). */
const CLOUDS = on('var(--sand)', 'var(--ink)')
const SUFFIX = ' — '

/** What to show at `path`, or `undefined` if there is no such page. `drafts` includes unpublished items. */
export function resolve(content: Content, path: string, drafts = false): View | undefined {
  const { site } = content
  const live = <T extends { published: boolean }>(items: T[]) => (drafts ? items : items.filter((x) => x.published))
  const services = live(content.services)
  const projects = live(content.projects)
  const posts = live(content.posts).toSorted((a, b) => b.date.localeCompare(a.date))
  const view = (seo: Seo, ground: Ground, page: PageData, image = site.shareImage.src): View => ({
    path, seo, image, site, year: new Date().getFullYear(), ground, page,
  })

  switch (path) {
    case '/': {
      const { home, testimonials } = content
      return view(home.seo, on('var(--sky)', 'var(--white)'), {
        kind: 'home',
        home,
        testimonials,
        services: pick(services, home.services.featured).map(serviceCard),
        work: pick(projects, home.work.featured).map(workCard),
        posts: posts.slice(0, 3).map(postCard),
        read: content.blogPage.read,
        clients: content.clients,
      })
    }
    case '/about/': {
      const { about, process, testimonials } = content
      return view(about.seo, CLOUDS, { kind: 'about', about, process, testimonials })
    }
    case '/services/': {
      const { servicesPage, process } = content
      return view(servicesPage.seo, CLOUDS, { kind: 'services', servicesPage, process, services: services.map(serviceCard) })
    }
    case '/work/':
      return view(content.workPage.seo, on('var(--ink)'), { kind: 'work', workPage: content.workPage, work: projects.map(workCard) })
    case '/clients/': {
      const { clientsPage, clients, testimonials } = content
      return view(clientsPage.seo, CLOUDS, { kind: 'clients', clientsPage, clients, testimonials })
    }
    case '/blog/':
      return view(content.blogPage.seo, CLOUDS, { kind: 'blog', blogPage: content.blogPage, posts: posts.map(postCard) })
    case '/faqs/':
      return view(content.faqPage.seo, CLOUDS, { kind: 'faqs', faqPage: content.faqPage, faqs: content.faqs })
    case '/contact/':
      return view(content.contactPage.seo, CLOUDS, { kind: 'contact', contactPage: content.contactPage })
  }

  const [, section, slug, rest] = path.split('/')
  if (!slug || rest !== '') return
  const titled = (name: string, description: string): Seo => ({ title: `${name}${SUFFIX}${site.name}`, description })

  if (section === 'services') {
    const service = services.find((s) => s.slug === slug)
    if (!service) return
    const others = services.filter((s) => s !== service)
    return view(titled(service.name, `${service.text} ${service.intro}`), CLOUDS, {
      kind: 'service',
      service,
      detail: content.servicesPage.detail,
      process: content.process,
      work: pick(projects, service.projects).map(workCard),
      // The same discipline first, then the rest.
      more: [...others.filter((s) => s.discipline === service.discipline), ...others.filter((s) => s.discipline !== service.discipline)]
        .slice(0, 6)
        .map(serviceCard),
    }, service.picture.src || undefined)
  }
  if (section === 'work') {
    const i = projects.findIndex((p) => p.slug === slug)
    if (i < 0) return
    const project = projects[i]
    return view(titled(project.name, project.lead), on(project.bg, project.fg), {
      kind: 'project',
      project,
      detail: content.workPage.detail,
      next: workCard(projects[(i + 1) % projects.length]),
    }, project.cover.src)
  }
  if (section === 'blog') {
    const post = posts.find((p) => p.slug === slug)
    if (!post) return
    return view(titled(post.title, post.excerpt), CLOUDS, {
      kind: 'post',
      post,
      blogPage: content.blogPage,
      more: posts.filter((p) => p !== post).slice(0, 3).map(postCard),
    }, post.cover.src)
  }
}

export function notFoundView(content: Content): View {
  const { notFound, site } = content
  return {
    path: '/404.html',
    seo: { title: `${notFound.title}${SUFFIX}${site.name}`, description: notFound.lead },
    image: site.shareImage.src,
    site,
    year: new Date().getFullYear(),
    ground: on('var(--ink)'),
    page: { kind: 'notFound', notFound },
  }
}

/** Address of every published page. */
export function listPaths(content: Content) {
  const items = (section: string, list: { slug: string; published: boolean }[]) =>
    list.filter((x) => x.published).map((x) => `/${section}/${x.slug}/`)
  return [
    '/', '/about/', '/services/', '/work/', '/clients/', '/blog/', '/faqs/', '/contact/',
    ...items('services', content.services),
    ...items('work', content.projects),
    ...items('blog', content.posts),
  ]
}
