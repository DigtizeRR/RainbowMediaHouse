import type { Picture } from '../content/fields.ts'
import type { Content, Post, Project, Service } from '../content/schema.ts'

export type Seo = { title: string; description: string }

export type ServiceCard = Pick<Service, 'name' | 'slug' | 'discipline' | 'includes' | 'picture' | 'main'> & { photos: Picture[] }
export type WorkCard = Pick<Project, 'name' | 'slug' | 'categories' | 'year' | 'cover'> & { shots: string[] }
export type PostCard = Pick<Post, 'title' | 'short' | 'tag' | 'slug' | 'date' | 'cover'>

/** The photos in a service's folder: its own two, then covers of its related projects. */
const serviceCard = (projects: Project[]) => ({ name, slug, discipline, includes, picture, tall, main, projects: related }: Service): ServiceCard => {
  const all = [tall, picture, ...pick(projects, related).map((p) => p.cover)].filter((p) => p.src)
  const photos = all.filter((p, i) => all.findIndex((q) => q.src === p.src) === i).slice(0, 3)
  return { name, slug, discipline, includes, picture, main, photos }
}
const workCard = ({ name, slug, categories, year, cover, gallery }: Project): WorkCard => ({
  name, slug, categories, year, cover, shots: gallery.slice(0, 3).map((g) => g.src),
})
const postCard = ({ title, short, tag, slug, date, cover }: Post): PostCard => ({ title, short, tag, slug, date, cover })

function pick<T extends { slug: string }>(from: T[], slugs: string[]) {
  return slugs.flatMap((s) => from.find((x) => x.slug === s) ?? [])
}

type PageOf = {
  home: Pick<Content, 'home' | 'testimonials'> & { services: ServiceCard[]; work: WorkCard[]; posts: PostCard[]; read: string; clients: Content['clients'] }
  about: Pick<Content, 'about' | 'process' | 'testimonials' | 'clients'> & { photos: Picture[] }
  services: Pick<Content, 'servicesPage' | 'process'> & { services: ServiceCard[] }
  service: { service: Service; detail: Content['servicesPage']['detail']; work: WorkCard[]; more: ServiceCard[]; process: Content['process'] }
  work: Pick<Content, 'workPage'> & { work: WorkCard[] }
  project: { project: Project; detail: Content['workPage']['detail']; next: WorkCard }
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
  page: PageData
}

const SUFFIX = ' — '
/** Pictures in the collage on About. */
const COLLAGE = 8

/** Pages that were merged into another one, and where they went. */
export const moved: Record<string, string> = { '/clients/': '/about/' }

/** What to show at `path`, or `undefined` if there is no such page. `drafts` includes unpublished items. */
export function resolve(content: Content, path: string, drafts = false): View | undefined {
  const { site } = content
  const live = <T extends { published: boolean }>(items: T[]) => (drafts ? items : items.filter((x) => x.published))
  const services = live(content.services)
  const projects = live(content.projects)
  const posts = live(content.posts).toSorted((a, b) => b.date.localeCompare(a.date))
  const view = (seo: Seo, page: PageData, image = site.shareImage.src): View => ({
    path, seo, image, site, year: new Date().getFullYear(), page,
  })

  switch (path) {
    case '/': {
      const { home, testimonials } = content
      return view(home.seo, {
        kind: 'home',
        home,
        testimonials,
        services: pick(services, home.services.featured).map(serviceCard(projects)),
        work: pick(projects, home.work.featured).map(workCard),
        posts: posts.slice(0, 4).map(postCard),
        read: content.blogPage.read,
        clients: content.clients,
      })
    }
    case '/about/': {
      const { about, process, testimonials, clients } = content
      const photos = about.team.length < COLLAGE ? projects.map((p) => p.cover) : about.team
      return view(about.seo, { kind: 'about', about, process, testimonials, clients, photos: photos.slice(0, COLLAGE) })
    }
    case '/services/': {
      const { servicesPage, process } = content
      return view(servicesPage.seo, { kind: 'services', servicesPage, process, services: services.map(serviceCard(projects)) })
    }
    case '/work/': {
      const featuredFirst = projects.toSorted((a, b) => Number(b.featured) - Number(a.featured))
      return view(content.workPage.seo, { kind: 'work', workPage: content.workPage, work: featuredFirst.map(workCard) })
    }
    case '/blog/':
      return view(content.blogPage.seo, { kind: 'blog', blogPage: content.blogPage, posts: posts.map(postCard) })
    case '/faqs/':
      return view(content.faqPage.seo, { kind: 'faqs', faqPage: content.faqPage, faqs: content.faqs })
    case '/contact/':
      return view(content.contactPage.seo, { kind: 'contact', contactPage: content.contactPage })
  }

  const [, section, slug, rest] = path.split('/')
  if (!slug || rest !== '') return
  const titled = (name: string, description: string): Seo => ({ title: `${name}${SUFFIX}${site.name}`, description })

  if (section === 'services') {
    const service = services.find((s) => s.slug === slug)
    if (!service) return
    const others = services.filter((s) => s !== service)
    return view(titled(`${service.name} services`, service.intro), {
      kind: 'service',
      service,
      detail: content.servicesPage.detail,
      process: content.process,
      work: pick(projects, service.projects).map(workCard),
      // The same discipline first, then the rest.
      more: [...others.filter((s) => s.discipline === service.discipline), ...others.filter((s) => s.discipline !== service.discipline)]
        .slice(0, 6)
        .map(serviceCard(projects)),
    }, service.picture.src || undefined)
  }
  if (section === 'work') {
    const i = projects.findIndex((p) => p.slug === slug)
    if (i < 0) return
    const project = projects[i]
    return view(titled(project.name, project.lead), {
      kind: 'project',
      project,
      detail: content.workPage.detail,
      next: workCard(projects[(i + 1) % projects.length]),
    }, project.banner.src || project.cover.src)
  }
  if (section === 'blog') {
    const post = posts.find((p) => p.slug === slug)
    if (!post) return
    return view({ title: post.title, description: post.excerpt }, {
      kind: 'post',
      post,
      blogPage: content.blogPage,
      more: posts.filter((p) => p !== post).slice(0, 4).map(postCard),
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
    page: { kind: 'notFound', notFound },
  }
}

/** Address of every published page. */
export function listPaths(content: Content) {
  const items = (section: string, list: { slug: string; published: boolean }[]) =>
    list.filter((x) => x.published).map((x) => `/${section}/${x.slug}/`)
  return [
    '/', '/about/', '/services/', '/work/', '/blog/', '/faqs/', '/contact/',
    ...items('services', content.services),
    ...items('work', content.projects),
    ...items('blog', content.posts),
  ]
}
